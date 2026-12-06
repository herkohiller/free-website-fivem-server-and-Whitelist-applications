import { NextResponse } from "next/server";
import { auth, resolveSessionUserId, unauthorizedOrDatabaseError } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/request";
import { ensureSubmissionAllowed } from "@/lib/submission-guards";

function canManageStaffApps(adminType: string | null | undefined): boolean {
  return adminType === "team" || adminType === "full";
}

export async function GET() {
  const session = await auth();
  const result = await resolveSessionUserId(session);
  if (!result.ok) return unauthorizedOrDatabaseError(result);
  const userId = result.userId;
  try {
    const adminType = (session!.user as { adminType?: string | null }).adminType;
    if (canManageStaffApps(adminType)) {
      const applications = await prisma.staffApplication.findMany({
        include: {
          user: true,
          reviewedByUser: { select: { username: true, avatar: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json(applications);
    }
    const applications = await prisma.staffApplication.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(applications);
  } catch (e) {
    console.error("[staff-applications] Error:", e);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  const result = await resolveSessionUserId(session);
  if (!result.ok) return unauthorizedOrDatabaseError(result);
  const userId = result.userId;
  const discordId = (session?.user as { discordId?: string } | undefined)?.discordId ?? null;
  const ipAddress = getClientIp(request);
  try {
    const body = await request.json();
    const { answers } = body;
    if (!answers || typeof answers !== "object") {
      return NextResponse.json({ error: "Puuduvad või vigased vastused" }, { status: 400 });
    }

    const normalized: Record<string, string> = {};
    for (const [key, val] of Object.entries(answers)) {
      if (typeof val === "string") {
        normalized[key] = val.trim();
      } else if (typeof val === "number") {
        normalized[key] = String(val);
      }
    }

    if (
      !normalized["Soovitud ametikoht"] ||
      !normalized["Vanus"] ||
      !normalized["Aktiivsus päevas (tundides)"] ||
      !normalized["Miks soovid meeskonnaga liituda ja mis on sinu eesmärk?"]
    ) {
      return NextResponse.json(
        { error: "Palun täida kõik kohustuslikud väljad!" },
        { status: 400 }
      );
    }

    const guard = await ensureSubmissionAllowed({
      kind: "staff",
      userId,
      discordId,
      ipAddress,
    });
    if (!guard.ok) {
      const response = NextResponse.json({ error: guard.error }, { status: guard.status });
      if (guard.retryAfterSeconds) {
        response.headers.set("Retry-After", String(guard.retryAfterSeconds));
      }
      return response;
    }

    const application = await prisma.staffApplication.create({
      data: {
        userId,
        answers: JSON.stringify(normalized),
        submitterIp: ipAddress,
        submitterDiscordId: discordId,
      },
      include: { user: true },
    });

    await createAuditLog({
      action: "staff_application_submitted",
      entityType: "staff_application",
      entityId: application.id,
      actorUserId: userId,
      actorDiscordId: discordId,
      targetDiscordId: application.user.discordId,
      ipAddress,
      metadata: {
        status: application.status,
      },
    });

    return NextResponse.json(application);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Avalduse esitamine ebaõnnestus" }, { status: 500 });
  }
}
