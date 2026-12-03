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
  const code = (serverCode || "").trim().replace(/^cfx\.re\/join\//i, "");
  const emptyPlayers: Array<FivemPlayer> = new Array();

  if (!code) {
    return {
      online: false,
      players: 0,
      maxPlayers: 64,
      connectCode: "",
      topPlayers: emptyPlayers,
    };
  }

  try {
    const apiUrl =
      "https://fivem.net" +
      encodeURIComponent(code);
    const res = await fetch(apiUrl, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      return {
        online: false,
        players: 0,
        maxPlayers: 64,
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
    const rawPlayers = Array.isArray(data?.players)
      ? data.players
      : new Array<{ name?: string; id?: number; ping?: number }>();

    return {
      online: true,
      players:
        typeof data?.clients === "number" ? data.clients : rawPlayers.length,
      maxPlayers:
        typeof data?.sv_maxclients === "number" ? data.sv_maxclients : 64,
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
      maxPlayers: 64,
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
    const connectCommand = serverInfo.connectCode
      ? `connect cfx.re/join/${serverInfo.connectCode}`
      : "connect play.streetsofsa.ee";
    const fillPercent = Math.min(
      100,
      Math.round((serverInfo.players / (serverInfo.maxPlayers || 64)) * 100)
    );

    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 text-white selection:bg-rose-500 selection:text-white">
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-35"
          style={{ backgroundImage: "url('/taust2.png')" }}
        />
        <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-zinc-950/75 via-zinc-950/85 to-zinc-950" />

        <div className="relative z-10 mx-auto max-w-7xl px-6 pt-28 pb-20">
          {/* HERO SEKTSIOON */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Vasak pool */}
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

            {/* Parem pool: Reaalajas Serveri Staatus */}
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

                {/* Mängijate loendur */}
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

                {/* Kiirühendus */}
                <div className="border-t border-white/10 pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                    Kiirühendus
                  </p>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/80 p-2 pl-4">
                    <code className="truncate font-mono text-xs text-zinc-200 sm:text-sm">
                      {connectCommand}
                    </code>
                    <a
                      href={
                        serverInfo.connectCode
                          ? `fivem://connect/cfx.re/join/${serverInfo.connectCode}`
                          : "/api/auth/signin"
                      }
                      className="shrink-0 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-rose-500"
                    >
                      Ühendu
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MIS ON STREETS OF SAN ANDREAS? */}
          <div className="mt-24">
            <h2 className="mb-8 text-2xl font-extrabold uppercase tracking-wide">
              Mis on <span className="text-rose-500">Streets of San Andreas?</span>
            </h2>

            <div className="grid gap-6 md:grid-cols-3">
              {/* Kaart 1 */}
              <div className="space-y-4 rounded-2xl border border-rose-500/25 bg-zinc-900/60 p-8 backdrop-blur-md transition hover:border-rose-500">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold uppercase">Majandus ja karjäär</h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  Unusta igav ja üksluine rahateenimine — meie linnas ootab sind läbimõeldud ja tasakaalus majandussüsteem, kus iga teenitud dollar omab päris väärtust. Alusta oma teekonda ausast tööst, proovi erinevaid ameteid ja kogu kapitali, et lubada endale paremat elu. Soeta unistuste sõidukeid, osta päris oma kinnisvara ning tee nutikaid tehinguid teiste kodanikega, et kasvatada oma varandust ja kindlustada oma tulevik linnas.
                </p>
              </div>

              {/* Kaart 2 */}
              <div className="space-y-4 rounded-2xl border border-rose-500/25 bg-zinc-900/60 p-8 backdrop-blur-md transition hover:border-rose-500">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold uppercase">Gängid ja allilm</h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  Tänavaelu ei ole siin lihtsalt tühjad lubadused, vaid täielikult toimiv ja läbimõeldud crew-süsteem, kus sinu tegudel on päris tagajärjed. Pane kokku oma usaldusväärne seltskond, võitle väärtuslike territooriumite nimel ja haara kontroll linna varjatud musta turu üle. Planeeri koos tiimiga kõrge riskiga rööve, tegele salakaubandusega ning tõesta kogu linnale, kes tegelikult tänavaid valitseb.
                </p>
              </div>

              {/* Kaart 3 */}
              <div className="space-y-4 rounded-2xl border border-rose-500/25 bg-zinc-900/60 p-8 backdrop-blur-md transition hover:border-rose-500">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold uppercase">Võim ja seadus</h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  Kui soovid hoida linna turvalisena ja päästa elusid, ootavad sind ees põhjalikult üles ehitatud riigiasutused. Liitu politseijaoskonnaga, et uurida keerulisi kuritegusid ja pidada kinni linna ohtlikumaid kurjategijaid, või astu kiirabi ridadesse, kus iga sekund loeb inimelu päästmisel. Lisaks on sul võimalus kaasa rääkida linna juhtimises ja kujundada seadusi, mis mõjutavad iga kodaniku igapäevaelu.
                </p>
              </div>
            </div>
          </div>

          {/* KUIDAS LIITUDA? */}
          <div className="mt-20">
            <h2 className="mb-8 text-2xl font-extrabold uppercase tracking-wide">
              Kuidas liituda?
            </h2>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-7 backdrop-blur-md">
                <span className="text-3xl font-black text-rose-500">01</span>
                <h3 className="mt-3 text-lg font-bold uppercase">Liitu Discordiga</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Logi sisse oma Discordi kontoga ja liitu meie kogukonna serveriga.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-7 backdrop-blur-md">
                <span className="text-3xl font-black text-rose-500">02</span>
                <h3 className="mt-3 text-lg font-bold uppercase">Vali oma tee</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Esita kodaniku avaldus (Whitelist) ja loo oma tegelaskuju.
                </p>
              </div>

              <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-7 backdrop-blur-md">
                <div>
                  <span className="text-3xl font-black text-rose-500">03</span>
                  <h3 className="mt-3 text-lg font-bold uppercase">Astu linna</h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Käivita FiveM, ühendu serveriga ja alusta oma lugu.
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-950/80 p-2 pl-3">
                  <code className="truncate font-mono text-xs text-zinc-300">
                    {connectCommand}
                  </code>
                  <a
                    href={
                      serverInfo.connectCode
                        ? `fivem://connect/cfx.re/join/${serverInfo.connectCode}`
                        : "/api/auth/signin"
                    }
                    className="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold uppercase text-white transition hover:bg-rose-500"
                  >
                    Liitu
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* JALUS */}
          <footer className="mt-20 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
            <div className="flex items-center gap-2">
              <span>Serveri staatus:</span>
              <span className={serverInfo.online ? "font-semibold text-emerald-400" : "font-semibold text-rose-500"}>
                ● {serverInfo.online ? "Online" : "Offline"}
              </span>
              <span>| Mängijaid: {serverInfo.players}/{serverInfo.maxPlayers}</span>
            </div>
            <div>Streets of San Andreas &copy; 2026</div>
          </footer>
        </div>
      </div>
    );
  }

  const resolved = await resolveSessionUserId(session);
  const userId = resolved.ok ? resolved.userId : null;

  const userApplications = userId
    ? await prisma.application.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      })
    : await prisma.application.findMany({
        where: { id: "__none__" },
      });

  const userStaffApplications = userId
    ? await prisma.staffApplication.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      })
    : await prisma.staffApplication.findMany({
        where: { id: "__none__" },
      });

  const [topCitizensRaw, totalMembersCount] = await Promise.all([
    prisma.user.findMany({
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
    }),
    prisma.user.count(),
  ]);

  const serverInfo = await getFivemServerInfo(branding.fivemServerDetailId);

  const approvedChar =
    userApplications.find((a) => a.status === "approved") ??
    userApplications.at(0) ??
    null;

  const citizenCode = approvedChar
    ? `SSA-${approvedChar.id.slice(-4).toUpperCase()}`
    : "MÄÄRAMATA";

  const initialCitizens = topCitizensRaw.map((m) => ({
    id: m.id,
    name: m.applications.at(0)?.inGameName || m.username,
    sub: m.username,
    hours: Math.floor((m.playtimeMinutes || 0) / 60),
    avatar: m.avatar,
  }));

  const myUserRecord = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: {
          playtimeMinutes: true,
          vehicleCount: true,
          propertyName: true,
          jobApplications: {
            where: { status: "approved" },
            orderBy: { updatedAt: "desc" },
            take: 1,
            include: {
              job: { select: { title: true } },
            },
          },
        },
      })
    : null;

  const initialMyHours = Math.floor((myUserRecord?.playtimeMinutes || 0) / 60);
  const activeFaction = myUserRecord?.jobApplications.at(0)?.job?.title || "Puudub";
  const vehicleCount = myUserRecord?.vehicleCount ?? 0;
  const propertyName = myUserRecord?.propertyName || "Puudub";

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-8">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="relative z-10 mx-auto max-w-7xl space-y-6">
        <TopAnnouncementBanner
          enabled={branding.topBannerEnabled ?? true}
          messages={
            branding.topBannerMessages && branding.topBannerMessages.length > 0
              ? branding.topBannerMessages
              : [
                  "Streets of San Andreas arendus on täies hoos — liitu meie Discordiga!",
                  "Whitelist avaldused on avatud! Esita oma taotlus juba täna.",
                ]
          }
          ctaLabel={branding.topBannerCtaLabel}
          ctaUrl={branding.topBannerCtaUrl}
        />
        <header className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {session.user.image ? (
              <img
                src={session.user.image}
                alt=""
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white/15"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-xl font-black text-rose-400 ring-1 ring-rose-500/30">
                {(session.user.name || "K").slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-zinc-300">
                  KODANIKU PORTAAL
                </span>
                <span className="text-xs text-zinc-500">•</span>
                <span className="text-xs text-zinc-400">
                  {totalMembersCount} liiget kogukonnas
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Tere, {session.user.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/apply"
              className="rounded-2xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
            >
              + Taotle Whitelisti
            </Link>
            <Link
              href="/apply/staff"
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-zinc-100 backdrop-blur-md transition hover:border-white/30 hover:bg-white/10"
            >
              Kandideeri meeskonda
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* SINU KODANIKU PASS (ID-KAARDI VISUAALIGA) */}
            <section className="rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-400">
                    IDENTITEET
                  </p>
                  <h2 className="mt-0.5 text-xl font-bold text-white">
                    Sinu kodaniku pass
                  </h2>
                </div>
                {approvedChar ? getStatusBadge(approvedChar.status) : null}
              </div>

              {approvedChar ? (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[260px_1fr]">
                  <CitizenIdCard
                    inGameName={approvedChar.inGameName}
                    age={approvedChar.age}
                    citizenCode={citizenCode}
                  />
                  {/* DETAILSED VÄLJAD PAREMAL */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Tegelase nimi
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-white">
                        {approvedChar.inGameName}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Passi kood
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-rose-300">
                        {citizenCode}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Vanus
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        {approvedChar.age}-aastane
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Fraktsioon
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-zinc-200">
                        {activeFaction}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Sõidukid
                      </p>
                      <p className="mt-1 text-sm font-bold text-zinc-200">
                        {vehicleCount} {vehicleCount === 1 ? "sõiduk" : "sõidukit"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Kinnisvara
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-zinc-200">
                        {propertyName}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
                  <p className="text-sm font-medium text-zinc-300">
                    Sul ei ole veel ühtegi tegelast loodud.
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Alusta whitelist-avalduse täitmisega, et saada linnakodanikuks.
                  </p>
                  <Link
                    href="/apply"
                    className="mt-4 inline-block rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-500"
                  >
                    Täida avaldus
                  </Link>
                </div>
              )}
            </section>

            {/* ESITATUD AVALDUSED */}
            <section className="rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                    AJALUGU
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-white">
                    Sinu esitatud avaldused
                  </h2>
                </div>
                <Link
                  href="/applications"
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300"
                >
                  Kõik avaldused →
                </Link>
              </div>

              {userApplications.length === 0 && userStaffApplications.length === 0 ? (
                <p className="py-8 text-center text-xs font-medium text-zinc-500">
                  Sa pole veel ühtegi avaldust esitanud.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {userApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">
                          Whitelist · {app.inGameName}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {new Date(app.createdAt).toLocaleDateString("et-EE")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(app.status)}
                        <Link
                          href="/applications"
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                        >
                          Vaata
                        </Link>
                      </div>
                    </div>
                  ))}

                  {userStaffApplications.map((staffApp) => (
                    <div
                      key={staffApp.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">
                          Meeskonna avaldus
                        </p>
                        <p className="text-xs text-zinc-500">
                          {new Date(staffApp.createdAt).toLocaleDateString("et-EE")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(staffApp.status)}
                        <Link
                          href="/applications"
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                        >
                          Vaata
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <section className="rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                  FIVEM SERVER
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    serverInfo.online
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      serverInfo.online ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"
                    }`}
                  />
                  {serverInfo.online ? "Online" : "Offline"}
                </span>
              </div>

              <div className="mt-4 rounded-2xl border border-white/5 bg-black/30 p-4">
                <p className="text-xs text-zinc-400">Mängijaid linnas</p>
                <p className="mt-1 text-3xl font-black text-white">
                  {serverInfo.players}
                  <span className="text-lg font-normal text-zinc-500">
                    {" "}
                    / {serverInfo.maxPlayers}
                  </span>
                </p>
              </div>

              {serverInfo.connectCode ? (
                <a
                  href={`fivem://connect/cfx.re/join/${serverInfo.connectCode}`}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
                >
                  Ühenda serveriga ▶
                </a>
              ) : (
                <div className="mt-4 rounded-2xl border border-white/5 bg-white/[0.03] p-3.5 text-xs text-zinc-400">
                  Määra FiveM serveri kood jaotises Admin → Bränding ja välimus.
                </div>
              )}
            </section>

            <TopCitizensCard
              initialCitizens={initialCitizens}
              initialMyHours={initialMyHours}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
