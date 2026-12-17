import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const secret = process.env.FIVEM_API_SECRET;

    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Puudub õigus" }, { status: 401 });
    }

    const body = await req.json();
    const discordId = String(body.discordId || "").trim();

    if (!discordId) {
      return NextResponse.json({ error: "Puudub discordId" }, { status: 400 });
    }

    const applications = await prisma.application.findMany({
      where: {
        status: "approved",
        OR: [
          { submitterDiscordId: discordId },
          { user: { discordId } },
        ],
      },
      orderBy: { createdAt: "asc" },
    });

    const charactersToSync = [];

    for (const app of applications) {
      let parsed: Record<string, unknown> = {};
      try {
        if (app.answers) parsed = JSON.parse(app.answers);
      } catch {}

      if (parsed.fivemSynced === true) continue;

      const fullName = String(parsed.inGameName || app.inGameName || "").trim();
      const nameParts = fullName.split(/\s+/);
      const firstname = String(parsed.firstName || parsed.firstname || nameParts[0] || "Kodanik").trim();
      const lastname = String(parsed.lastName || parsed.lastname || nameParts.slice(1).join(" ") || "Tundmatu").trim();

      const rawDob = String(parsed.dateOfBirth || parsed.dob || parsed.birthdate || parsed.birthDate || "").trim();
      let birthdate = "1995-01-01";
      if (/^\d{4}-\d{2}-\d{2}$/.test(rawDob)) {
        birthdate = rawDob;
      } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(rawDob)) {
        const [mm, dd, yyyy] = rawDob.split("/");
        birthdate = `${yyyy}-${mm}-${dd}`;
      } else if (app.age && app.age > 0) {
        const year = new Date().getFullYear() - app.age;
        birthdate = `${year}-01-01`;
      }

      const rawGender = String(parsed.gender || parsed.sex || "").toLowerCase();
      const gender = rawGender.includes("naine") || rawGender.includes("female") || rawGender === "1" ? 1 : 0;

      charactersToSync.push({
        firstname,
        lastname,
        birthdate,
        gender,
        nationality: "Eesti",
        backstory: app.characterStory || "",
      });

      parsed.fivemSynced = true;
      await prisma.application.update({
        where: { id: app.id },
        data: { answers: JSON.stringify(parsed) },
      });
    }

    return NextResponse.json({ characters: charactersToSync });
  } catch (error) {
    console.error("FiveM avalduse karakteri sünkroniseerimise viga:", error);
    return NextResponse.json({ error: "Serveri viga" }, { status: 500 });
  }
}

