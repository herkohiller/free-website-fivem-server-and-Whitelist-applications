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
    const discordIds: Array<string> = body.discordIds;
    const minutesToAdd: number = body.minutesToAdd;

    if (!Array.isArray(discordIds) || typeof minutesToAdd !== "number" || minutesToAdd <= 0) {
      return NextResponse.json({ error: "Vigased andmed" }, { status: 400 });
    }

    if (discordIds.length === 0) {
      return NextResponse.json({ success: true, updated: 0 });
    }

    const result = await prisma.user.updateMany({
      where: {
        discordId: { in: discordIds },
      },
      data: {
        playtimeMinutes: { increment: minutesToAdd },
        lastActiveAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, updated: result.count });
  } catch (error) {
    console.error("FiveM mänguaja uuendamise viga:", error);
    return NextResponse.json({ error: "Serveri viga" }, { status: 500 });
  }
}
