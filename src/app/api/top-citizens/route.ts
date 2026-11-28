import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ playtimeMinutes: "desc" }, { createdAt: "asc" }],
      take: 10,
      select: {
        id: true,
        username: true,
        avatar: true,
        playtimeMinutes: true,
        applications: {
          where: { status: "approved" },
          take: 1,
          select: { inGameName: true },
        },
      },
    });

    const formatted = users.map((m) => ({
      id: m.id,
      name: m.applications.at(0)?.inGameName || m.username,
      sub: m.username,
      hours: Math.floor((m.playtimeMinutes || 0) / 60),
      avatar: m.avatar,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("TOP 10 laadimise viga:", error);
    return NextResponse.json(
      { error: "Andmete laadimine ebaõnnestus" },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ playtimeMinutes: "desc" }, { createdAt: "asc" }],
      take: 10,
      select: {
        id: true,
        username: true,
        avatar: true,
        playtimeMinutes: true,
        applications: {
          where: { status: "approved" },
          take: 1,
          select: { inGameName: true },
        },
      },
    });

    const formatted = users.map((m) => ({
      id: m.id,
      name: m.applications.at(0)?.inGameName || m.username,
      sub: m.username,
      hours: Math.floor((m.playtimeMinutes || 0) / 60),
      avatar: m.avatar,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("TOP 10 laadimise viga:", error);
    return NextResponse.json(
      { error: "Andmete laadimine ebaõnnestus" },
      { status: 500 }
    );
  }
}
