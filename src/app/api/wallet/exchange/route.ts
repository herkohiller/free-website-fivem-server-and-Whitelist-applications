import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Pead olema sisse logitud." }, { status: 401 });
    }

    const sessionUser = session.user as { id?: string; discordId?: string; email?: string };
    const orConditions = new Array<Record<string, string>>();
    if (sessionUser.discordId) orConditions.push({ discordId: sessionUser.discordId });
    if (sessionUser.id) orConditions.push({ id: sessionUser.id });
    if (sessionUser.email) orConditions.push({ email: sessionUser.email });

    if (orConditions.length === 0) {
      return NextResponse.json({ error: "Kasutaja tunnust ei leitud." }, { status: 400 });
    }

    const dbUser = await prisma.user.findFirst({
      where: { OR: orConditions },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Kasutajat ei leitud." }, { status: 404 });
    }

    const coinsToClaim = Math.floor(dbUser.playtimeMinutes / 120);
    if (coinsToClaim < 1) {
      return NextResponse.json(
        { error: "Sul on vaja vähemalt 2 tundi mänguaega (1 punkt)." },
        { status: 400 }
      );
    }

    const minutesToDeduct = coinsToClaim * 120;

    const updatedUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        playtimeMinutes: { decrement: minutesToDeduct },
        coins: { increment: coinsToClaim },
      },
    });

    return NextResponse.json({
      success: true,
      claimedCoins: coinsToClaim,
      newCoins: updatedUser.coins,
      remainingMinutes: updatedUser.playtimeMinutes,
    });
  } catch (err) {
    console.error("Exchange error:", err);
    return NextResponse.json({ error: "Vahetamine ebaõnnestus." }, { status: 500 });
  }
}
