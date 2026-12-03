import Link from "next/link";
import { auth, resolveSessionUserId } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getBrandingSettings } from "@/lib/site-settings";
import { TopCitizensCard } from "@/components/top-citizens-card";
import { CitizenIdCard } from "@/components/citizen-id-card";
import { TopAnnouncementBanner } from "@/components/top-announcement-banner";

export const dynamic = "force-dynamic";

type FivemPlayer = {
  name: string;
  id: number;
  ping: number;
};

type FivemServerInfo = {
  online: boolean;
  players: number;
  maxPlayers: number;
  connectCode: string;
  topPlayers: Array<FivemPlayer>;
};

async function getFivemServerInfo(
  serverCode: string | null | undefined
): Promise<FivemServerInfo> {
  const code = (serverCode || "zjo97p5").trim().replace(/^cfx\.re\/join\//i, "");
  const emptyPlayers: Array<FivemPlayer> = [];

  if (!code) {
    return {
      online: false,
      players: 0,
      maxPlayers: 48,
      connectCode: "",
      topPlayers: emptyPlayers,
    };
  }

  try {
    const apiUrl = `https://fivem.net{encodeURIComponent(code)}`;
    const res = await fetch(apiUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        online: false,
        players: 0,
        maxPlayers: 48,
        connectCode: code,
        topPlayers: emptyPlayers,
      };
    }

    const json = (await res.json()) as {
      Data?: {
        clients?: number;
        sv_maxclients?: number;
        players?: Array<{ name?: string; id?: number; ping?: number }>;
      };
    };

    const data = json.Data;
    const rawPlayers = Array.isArray(data?.players) ? data.players : [];

    return {
      online: true,
      players:
        typeof data?.clients === "number" ? data.clients : rawPlayers.length,
      maxPlayers:
        typeof data?.sv_maxclients === "number" ? data.sv_maxclients : 48,
      connectCode: code,
      topPlayers: rawPlayers.slice(0, 10).map((p, i) => ({
        name: p.name || `Mängija #${i + 1}`,
        id: p.id ?? i + 1,
        ping: p.ping ?? 0,
      })),
    };
  } catch {
    return {
      online: false,
      players: 0,
      maxPlayers: 48,
      connectCode: code,
      topPlayers: emptyPlayers,
    };
  }
}

function getStatusBadge(status: string) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Kinnitatud
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-inset ring-rose-500/30">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
        Tagasi lükatud
      </span>
    );
  }
  if (status === "device_check") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-500/30">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
        Seadmekontroll
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-inset ring-amber-500/30">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
      Ülevaatamisel
    </span>
  );
}

export default async function HomePage() {
  const session = await auth();
  const branding = await getBrandingSettings();

  if (!session?.user) {
    const serverInfo = await getFivemServerInfo(branding.fivemServerDetailId);
    const activeCode = serverInfo.connectCode || "zjo97p5";
    const connectCommand = `connect cfx.re/join/${activeCode}`;
    const fillPercent = Math.min(
      100,
      Math.round((serverInfo.players / (serverInfo.maxPlayers || 48)) * 100)
    );

    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 text-white selection:bg-rose-500 selection:text-white">
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-35"
          style={{ backgroundImage: "url('/taust2.png')" }}
        />
        <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-zinc-950/75 via-zinc-950/85 to-zinc-950" />

        <div className="relative z-10 mx-auto max-w-7xl px-6 pt-28 pb-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-rose-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                Streets of San Andreas RP
              </div>

              <h1 className="text-5xl font-black uppercase tracking-tight leading-[1.05] sm:text-6xl md:text-7xl">
                SINU UUS ELU <br />
                <span className="text-rose-500">ALGAB SIIN</span>
              </h1>

              <div className="flex max-w-xl items-center gap-3 text-sm text-zinc-300 sm:text-base">
                <span className="h-12 w-0.5 shrink-0 bg-rose-500" />
                <p>
                  Väsinud nädalatepikkusest ootamisest ja poolikutest süsteemidest? Streets of San Andreas pakub kiiret tuge ja läbimõeldud mänguelamust — loo oma karakter ja astu linna juba täna!
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/api/auth/signin"
                  className="rounded-xl bg-rose-600 px-8 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
                >
                  Alusta mängimist
                </Link>
                <Link
                  href="/rules"
                  className="rounded-xl border border-white/10 bg-zinc-900/70 px-8 py-4 text-sm font-bold uppercase tracking-wide text-white backdrop-blur-md transition hover:bg-white/10"
                >
                  Loe reegleid
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="space-y-6 rounded-2xl border border-white/10 bg-zinc-900/70 p-7 shadow-2xl backdrop-blur-xl">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                    Server Status:
                  </p>
                  {serverInfo.online ? (
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-black tracking-wide text-emerald-400">
                        ONLINE
                      </span>
                      <span className="h-3.5 w-3.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-black tracking-wide text-rose-500">
                        OFFLINE
                      </span>
                      <span className="h-3.5 w-3.5 rounded-full bg-rose-500" />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <span>Mängijaid:</span>
                    <span className="text-sm text-white">
                      <strong>{serverInfo.players}</strong> / {serverInfo.maxPlayers}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-rose-500 transition-all duration-500"
                      style={{ width: `${fillPercent}%` }}
                    />
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                    Kiirühendus
                  </p>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/80 p-2 pl-4">
                    <code className="truncate font-mono text-xs text-zinc-200 sm:text-sm">
                      {connectCommand}
                    </code>
                    <a
                      href={`fivem://connect/cfx.re/join/${activeCode}`}
                      className="shrink-0 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-rose-500"
                    >
                      Ühendu
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-24">
            <h2 className="mb-8 text-2xl font-extrabold uppercase tracking-wide">
              Mis on <span className="text-rose-500">Streets of San Andreas?</span>
            </h2>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-4 rounded-2xl border border-rose-500/25 bg-zinc-900/60 p-8 backdrop-blur-md transition hover:border-rose-500">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
