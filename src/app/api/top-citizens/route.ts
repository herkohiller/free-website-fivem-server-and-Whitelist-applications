import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.FIVEM_API_SECRET}`) {
      return NextResponse.json({ error: 'Keelatud' }, { status: 401 });
    }

    const { discordIds, minutesToAdd } = await req.json();

    if (!Array.isArray(discordIds) || typeof minutesToAdd !== 'number') {
      return NextResponse.json({ error: 'Vigased andmed' }, { status: 400 });
    }

    await prisma.user.updateMany({
      where: {
        discordId: { in: discordIds },
      },
      data: {
        playtimeMinutes: { increment: minutesToAdd },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('FiveM mänguaja uuendamise viga:', error);
    return NextResponse.json({ error: 'Serveri viga' }, { status: 500 });
  }
}

