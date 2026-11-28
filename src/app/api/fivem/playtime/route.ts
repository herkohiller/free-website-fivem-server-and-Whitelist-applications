import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface PlayerSyncData {
  discordId: string;
  vehicleCount?: number;
  propertyName?: string | null;
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const secret = process.env.FIVEM_API_SECRET;

    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Puudub õigus" }, { status: 401 });
    }

    const body = await req.json();
    const minutesToAdd: number = body.minutesToAdd;

    if (typeof minutesToAdd !== "number" || minutesToAdd <= 0) {
      return NextResponse.json({ error: "Vigased minutid" }, { status: 400 });
    }

    // Uus formaat: players = [{ discordId, vehicleCount, propertyName }]
    const players: Array<PlayerSyncData> = Array.isArray(body.players)
      ? body.players
      : Array.isArray(body.discordIds)
        ? body.discordIds.map((id: string) => ({ discordId: id }))
        : new Array();

    if (players.length === 0) {
      return NextResponse.json({ success: true, updated: 0 });
    }

    let updatedCount = 0;

    for (const p of players) {
      if (!p.discordId) continue;

      const updateData: Record<string, any> = {
        playtimeMinutes: { increment: minutesToAdd },
        lastActiveAt: new Date(),
      };

      if (typeof p.vehicleCount === "number" && p.vehicleCount >= 0) {
        updateData.vehicleCount = Math.floor(p.vehicleCount);
      }

      if (p.propertyName !== undefined) {
        updateData.propertyName =
          typeof p.propertyName === "string" && p.propertyName.trim().length > 0
            ? p.propertyName.trim()
            : null;
      }

      const res = await prisma.user.updateMany({
        where: { discordId: p.discordId },
        data: updateData,
      });

      updatedCount += res.count;
    }

    return NextResponse.json({ success: true, updated: updatedCount });
  } catch (error) {
    console.error("FiveM sünkroniseerimise viga:", error);
    return NextResponse.json({ error: "Serveri viga" }, { status: 500 });
  }
}
