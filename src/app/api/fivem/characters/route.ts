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

    const user = await prisma.user.findUnique({
      where: { discordId },
      include: {
        characters: {
          where: { synced: false },
        },
      },
    });

    if (!user || user.characters.length === 0) {
      return NextResponse.json({ characters: [] });
    }

    await prisma.character.updateMany({
      where: { id: { in: user.characters.map((c) => c.id) } },
      data: { synced: true },
    });

    return NextResponse.json({ characters: user.characters });
  } catch (error) {
    console.error("FiveM karakterite sünkroniseerimise viga:", error);
    return NextResponse.json({ error: "Serveri viga" }, { status: 500 });
  }
}
