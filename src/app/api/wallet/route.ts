import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Pole sisse logitud" }, { status: 401 });
    }

    const sessionUser = session.user as { id?: string; discordId?: string; email?: string };
    const orConditions = new Array<Record<string, string>>();
    if (sessionUser.discordId) orConditions.push({ discordId: sessionUser.discordId });
    if (sessionUser.id) orConditions.push({ id: sessionUser.id });
    if (sessionUser.email) orConditions.push({ email: sessionUser.email });

    if (orConditions.length === 0) {
      return NextResponse.json({ coins: 0, playtimeMinutes: 0, availablePoints: 0, progressMinutes: 0 });
    }

    const dbUser = await prisma.user.findFirst({
      where: { OR: orConditions },
      select: { coins: true, playtimeMinutes: true },
    });

    if (!dbUser) {
      return NextResponse.json({ coins: 0, playtimeMinutes: 0, availablePoints: 0, progressMinutes: 0 });
    }

    return NextResponse.json({
      coins: dbUser.coins,
      playtimeMinutes: dbUser.playtimeMinutes,
      availablePoints: Math.floor(dbUser.playtimeMinutes / 120),
      progressMinutes: dbUser.playtimeMinutes % 120,
    });
  } catch {
    return NextResponse.json({ error: "Viga andmete laadimisel" }, { status: 500 });
  }
}
