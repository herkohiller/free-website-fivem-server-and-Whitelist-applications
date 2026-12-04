import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const COIN_ITEMS: Record<string, { title: string; cost: number; autoDeliver?: boolean }> = {
  "teine-karakter": { title: "Teine karakter", cost: 100, autoDeliver: true },
  "sosa-audio": { title: "Sosa Audio (/raadio)", cost: 100, autoDeliver: true },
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

    // Automaatne kättetoimetamine FiveM serverisse
    if (product.autoDeliver) {
      if (!dbUser.discordId) {
        return NextResponse.json({ error: "Sinu kontol puudub ühendatud Discord ID!" }, { status: 400 });
      }

      const fivemUrl = process.env.FIVEM_SERVER_URL?.trim();
      const apiSecret = process.env.SOSA_AUDIO_SECRET?.trim() || "World001@";

      if (fivemUrl) {
        let endpoint = "";
        const payload: Record<string, string> = {
          secret: apiSecret,
          discordId: dbUser.discordId,
        };

        if (itemId === "sosa-audio") {
          endpoint = "/sosa_audio/giveaudio";
        } else if (itemId === "teine-karakter") {
          endpoint = "/sosa_char/giveslot";
        }

        const fivemRes = await fetch(`${fivemUrl}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!fivemRes.ok) {
          let errorMsg = "FiveM serveriga ei saadud ühendust. Proovi hetke pärast uuesti.";
          try {
            const errData = await fivemRes.json();
            if (errData?.error) errorMsg = errData.error;
          } catch {
            // Kasutame vaikimisi veateadet, kui vastus pole JSON
          }
          return NextResponse.json({ error: errorMsg }, { status: 502 });
        }
      }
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
              title: product.autoDeliver ? "✅ Automaatne ost aktiveeritud!" : "🎁 Uus tellimus coinide eest!",
              color: product.autoDeliver ? 5763719 : 15844367,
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

    let successMessage = `Ostsid toote "${product.title}"! Ava nüüd ticket, et see kätte saada.`;
    if (itemId === "sosa-audio") {
      successMessage = `Ostsid "${product.title}"! See on nüüd serveris automaatselt aktiveeritud (/raadio).`;
    } else if (itemId === "teine-karakter") {
      successMessage = `Ostsid "${product.title}"! Sul on nüüd karakterite valikus üks lisapesa avatud.`;
    }

    return NextResponse.json({
      success: true,
      newCoins: updated.coins,
      message: successMessage,
    });
  } catch (err) {
    console.error("Spend error:", err);
    return NextResponse.json({ error: "Ostmine ebaõnnestus." }, { status: 500 });
  }
}
