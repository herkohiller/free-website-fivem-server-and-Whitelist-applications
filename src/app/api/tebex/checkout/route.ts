import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_PACKAGES: Record<string, { packageId: number; coins: number }> = {
  "coins-100": { packageId: 7845944, coins: 100 }, // Pane siia 100 Coini ID
  "coins-150": { packageId: 7845945, coins: 150 }, // Pane siia 150 Coini ID
  "coins-200": { packageId: 7845952, coins: 200 }, // Pane siia 200 Coini ID
  "coins-300": { packageId: 7845953, coins: 300 }, // Pane siia 300 Coini ID
};

const TEBEX_API_BASE = ["https://", "headless.tebex.io", "/api"].join("");

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Pead olema sisse logitud." }, { status: 401 });
    }

    const body = (await req.json()) as { itemId?: string };
    const selected = body.itemId ? ALLOWED_PACKAGES[body.itemId] : undefined;

    if (!selected) {
      return NextResponse.json({ error: "Vigane coinipakett." }, { status: 400 });
    }

    const sessionUser = session.user as {
      id?: string;
      discordId?: string;
      email?: string;
      name?: string;
    };

    const orConditions = [];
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
      return NextResponse.json({ error: "Kasutajat ei leitud andmebaasist." }, { status: 404 });
    }

    const token =
      process.env.TEBEX_PUBLIC_TOKEN || process.env.NEXT_PUBLIC_TEBEX_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "Tebex API võti (TEBEX_PUBLIC_TOKEN) on seadistamata." },
        { status: 500 }
      );
    }

    const baseUrl =
      process.env.NEXTAUTH_URL ||
      process.env.AUTH_URL ||
      "https://streetsofsanandreas.ee";

    // 1. Loome Tebex Headless ostukorvi
    const basketRes = await fetch(
      `${TEBEX_API_BASE}/accounts/${encodeURIComponent(token)}/baskets`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complete_url: `${baseUrl}/pood?success=1`,
          cancel_url: `${baseUrl}/pood`,
          custom: {
            discord_id: dbUser.discordId,
            discord_name: dbUser.username || session.user.name || "Mängija",
            coins: selected.coins,
          },
        }),
      }
    );

    if (!basketRes.ok) {
      const errText = await basketRes.text();
      return NextResponse.json(
        { error: `Tebex ostukorvi viga: ${errText}` },
        { status: 502 }
      );
    }

    const basketJson = (await basketRes.json()) as {
      data?: { ident?: string };
    };
    const basketIdent = basketJson.data?.ident;

    if (!basketIdent) {
      return NextResponse.json(
        { error: "Tebex ei tagastanud ostukorvi ID-d." },
        { status: 502 }
      );
    }

    // 2. Lisame valitud coinipaketi ostukorvi
    const addPkgRes = await fetch(
      `${TEBEX_API_BASE}/baskets/${encodeURIComponent(basketIdent)}/packages`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          package_id: selected.packageId,
          quantity: 1,
        }),
      }
    );

    if (!addPkgRes.ok) {
      const errText = await addPkgRes.text();
      return NextResponse.json(
        { error: `Paketi lisamise viga: ${errText}` },
        { status: 502 }
      );
    }

    const finalBasket = (await addPkgRes.json()) as {
      data?: { links?: { checkout?: string } };
    };
    const checkoutUrl = finalBasket.data?.links?.checkout;

    if (!checkoutUrl) {
      return NextResponse.json(
        { error: "Makselehe linki ei leitud." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: checkoutUrl });
  } catch (err) {
    console.error("Tebex checkout error:", err);
    return NextResponse.json(
      { error: "Serveri viga makselehe loomisel." },
      { status: 500 }
    );
  }
}
