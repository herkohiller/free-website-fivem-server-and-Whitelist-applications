import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.customOrder.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "Andmete laadimine ebaõnnestus." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  const isAdmin = (session?.user as { isAdmin?: boolean } | undefined)?.isAdmin;

  if (!isAdmin) {
    return NextResponse.json({ error: "Puuduvad admini õigused." }, { status: 403 });
  }

  try {
    const { icCode, title, orderLink } = await req.json();
    if (!icCode || !title || !orderLink) {
      return NextResponse.json({ error: "Kõik väljad on kohustuslikud." }, { status: 400 });
    }

    const created = await prisma.customOrder.create({
      data: {
        icCode: String(icCode).trim(),
        title: String(title).trim(),
        orderLink: String(orderLink).trim(),
      },
    });

    return NextResponse.json(created);
  } catch {
    return NextResponse.json({ error: "Salvestamine ebaõnnestus." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await auth();
  const isAdmin = (session?.user as { isAdmin?: boolean } | undefined)?.isAdmin;

  if (!isAdmin) {
    return NextResponse.json({ error: "Puuduvad admini õigused." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID puudub." }, { status: 400 });

    await prisma.customOrder.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Kustutamine ebaõnnestus." }, { status: 500 });
  }
}


