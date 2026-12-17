import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function getDbUser() {
  const session = await auth();
  if (!session?.user) return null;

  const sessionUser = session.user as { id?: string; discordId?: string; email?: string };
  const orConditions = [];
  if (sessionUser.discordId) orConditions.push({ discordId: sessionUser.discordId });
  if (sessionUser.id) orConditions.push({ id: sessionUser.id });
  if (sessionUser.email) orConditions.push({ email: sessionUser.email });

  if (orConditions.length === 0) return null;
  return prisma.user.findFirst({ where: { OR: orConditions } });
}

export async function GET() {
  const dbUser = await getDbUser();
  if (!dbUser) return NextResponse.json({ error: "Pole sisse logitud" }, { status: 401 });

  const characters = await prisma.character.findMany({
    where: { userId: dbUser.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ characters });
}

export async function POST(req: Request) {
  try {
    const dbUser = await getDbUser();
    if (!dbUser) return NextResponse.json({ error: "Pole sisse logitud" }, { status: 401 });

    const body = await req.json();
    const firstname = String(body.firstname || "").trim();
    const lastname = String(body.lastname || "").trim();
    const birthdate = String(body.birthdate || "").trim();
    const gender = Number(body.gender) === 1 ? 1 : 0;
    const nationality = String(body.nationality || "Eesti").trim();
    const backstory = String(body.backstory || "").trim();

    if (firstname.length < 2 || lastname.length < 2) {
      return NextResponse.json({ error: "Ees- ja perekonnanimi peavad olema vähemalt 2 tähte pikad." }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdate)) {
      return NextResponse.json({ error: "Vigane sünnikuupäev (kasuta formaati AAAA-KK-PP)." }, { status: 400 });
    }

    const char = await prisma.character.create({
      data: {
        userId: dbUser.id,
        firstname,
        lastname,
        birthdate,
        gender,
        nationality,
        backstory: backstory || null,
      },
    });

    return NextResponse.json({ success: true, character: char });
  } catch (error) {
    console.error("Karakteri loomise viga:", error);
    return NextResponse.json({ error: "Serveri viga karakteri loomisel" }, { status: 500 });
  }
}
