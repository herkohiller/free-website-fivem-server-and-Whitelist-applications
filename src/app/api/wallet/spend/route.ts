import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const COIN_ITEMS: Record<string, { title: string; cost: number }> = {
  "teine-karakter": { title: "Teine karakter", cost: 100 },
  "sosa-audio": { title: "Sosa Audio (/raadio)", cost: 100 },
  "ped-character": { title: "Ped Character", cost: 150 },
  "eritellimus": { title: "Imporditud Sõiduk (Eritellimus)", cost: 200 },
  "custom-mlo": { title: "Maja MLO", cost: 300 },
};


export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Pead olema sisse logitud." }, { status: 401 });
    }

    const { itemId } = (await req.json()) as { itemId?: string };
    const product = itemId ? COIN_ITEMS[itemId] : undefined;

    if (!product) {
      return NextResponse.json({ error: "Vigane toode." }, { status: 400 });
    }

    const sessionUser = session.user as { id?: string; discordId?: string; email?: string; name?: string };
    const orConditions = new Array<Record<string, string>>();
    if (sessionUser.discordId) orConditions.push({ discordId: sessionUser.discordId });
    if (sessionUser.id) orConditions.push({ id: sessionUser.id });
    if (sessionUser.email) orConditions.push({ email: sessionUser.email });

    if (orConditions.length === 0) {
      return NextResponse.json({ error: "Kasutaja tunnust ei leitud." }, { status: 400 });
    }

    const dbUser = await prisma.user.findFirst({ where: { OR: orConditions } });
    if (!dbUser) {
      return NextResponse.json({ error: "Kasutajat ei leitud." }, { status: 404 });
    }

    if (dbUser.coins < product.cost) {
      return NextResponse.json(
        { error: `Sul pole piisavalt coine! Vaja on ${product.cost} coini, sul on ${dbUser.coins}.` },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: dbUser.id },
      data: { coins: { decrement: product.cost } },
    });

    const webhookUrl = process.env.TEBEX_DISCORD_WEBHOOK_URL?.trim();
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          embeds: [
            {
              title: "🎁 Uus tellimus coinide eest!",
              color: 15844367,
              fields: [
                { name: "Mängija", value: `${dbUser.username} (<@${dbUser.discordId}>)`, inline: true },
                { name: "Toode", value: product.title, inline: true },
                { name: "Maksumus", value: `${product.cost} 🪙`, inline: true },
              ],
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });
    }

    return NextResponse.json({
      success: true,
      newCoins: updated.coins,
      message: `Ostsid toote "${product.title}"! Ava nüüd ticket, et see kätte saada.`,
    });
  } catch (err) {
    console.error("Spend error:", err);
    return NextResponse.json({ error: "Ostmine ebaõnnestus." }, { status: 500 });
  }
}
