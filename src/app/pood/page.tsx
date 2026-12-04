"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

type CoinPackage = {
  id: string;
  coins: number;
  title: string;
  description: string;
  price: string;
  badge?: string;
  featured?: boolean;
};

type PerkItem = {
  id: string;
  category: string;
  title: string;
  description: string;
  coinCost: number;
  duration: string;
  badge: string;
  featured?: boolean;
  features: Array<string>;
};

const COIN_PACKAGES: Array<CoinPackage> = [
  {
    id: "coins-100",
    coins: 100,
    title: "100 Coini",
    description: "Ideaalne stardipakett näiteks teise karakteri avamiseks.",
    price: "10.00 €",
  },
  {
    id: "coins-150",
    coins: 150,
    title: "150 Coini",
    description: "Täpselt paras kogus unikaalse Ped Characteri soetamiseks.",
    price: "15.00 €",
  },
  {
    id: "coins-200",
    coins: 200,
    title: "200 Coini",
    description: "Kõige populaarsem valik — piisav imporditud sõiduki jaoks.",
    price: "20.00 €",
    badge: "POPULAARSEIM",
    featured: true,
  },
  {
    id: "coins-300",
    coins: 300,
    title: "300 Coini",
    description: "Maksimaalne kogus privaatse Maja MLO tellimiseks.",
    price: "30.00 €",
    badge: "PARIM VÄÄRTUS",
  },
];

const PERK_ITEMS: Array<PerkItem> = [
  {
    id: "teine-karakter",
    category: "Karakter",
    title: "Teine karakter",
    description:
      "Ava oma kontole lisakarakteri koht, et mängida serveris korraga kahte täiesti erinevat tegelast ja lugu.",
    coinCost: 100,
    duration: "PÜSIV",
    badge: "SOODNE",
    features: [
      "Lisakarakteri pesa sinu kontole",
      "Eraldi pank, sõidukid ja elukoht",
      "Püsiv ligipääs pärast aktiveerimist",
    ],
  },
    {
    id: "sosa-audio",
    category: "Sõidukid",
    title: "Sosa Audio",
    description:
      "Paigalda oma sõidukitesse tipptasemel helisüsteem (/raadio ja /muss) koos bassivõimenduse ja raadiuse reguleerimisega.",
    coinCost: 100,
    duration: "PÜSIV",
    badge: "UUS",
    features: [
      "Kasutatav igas sõidukis (/raadio ja /muss)",
      "Reguleeritav helitugevus, raadius ja bassivõimendus",
      "Püsiv ligipääs pärast aktiveerimist",
    ],
  },
  {
    id: "ped-character",
    category: "Karakter",
    title: "Ped Character",
    description:
      "Soeta endale eriline Ped tegelaskuju mudel, mis eristab sind tavapärastest linnakodanikest.",
    coinCost: 150,
    duration: "PÜSIV",
    badge: "ERILINE",
    features: [
      "Valitud Ped mudel sinu karakterile",
      "Unikaalne välimus serveris",
      "Kiire seadistus meeskonna poolt",
    ],
  },
  {
    id: "eritellimus",
    category: "Sõidukid",
    title: "Imporditud Sõiduk",
    description:
      "Soeta endale unikaalne lore-friendly sõiduk koos kohandatud numbrimärgiga, mis sobitub loomulikult serveri keskkonda.",
    coinCost: 200,
    duration: "PÜSIV",
    badge: "POPULAARNE",
    featured: true,
    features: [
      "Lore-friendly mudel serveri valikust",
      "Kohandatud numbrimärk hinna sees",
      "Kiire paigaldus serverisse",
    ],
  },
  {
    id: "custom-mlo",
    category: "Kinnisvara",
    title: "Maja MLO",
    description:
      "Sinu ettevõttele, gängile või kodule loodud privaatne elamu siseruum (MLO) koos panipaikade ja ukselukkudega.",
    coinCost: 300,
    duration: "PÜSIV",
    badge: "PREMIUM",
    features: [
      "Privaatne kinnisvara siseruum",
      "Optimeeritud FPS ja sujuv töö",
      "Privaatsed ukselukud ja panipaigad",
    ],
  },
];

function GoldCoinIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className}>
      <defs>
        <linearGradient id="coinGold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="coinInner" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#coinGold)" />
      <circle cx="32" cy="32" r="22" fill="url(#coinInner)" stroke="#FEF3C7" strokeWidth="1.5" strokeOpacity="0.6" />
      <path
        d="M34.5 22.5C34.5 21.1 33.4 20 32 20C30.6 20 29.5 21.1 29.5 22.5V23.8C27.2 24.4 25.5 26.3 25.5 28.8C25.5 31.8 27.9 33.2 31.4 34.1C34.1 34.8 34.8 35.6 34.8 36.9C34.8 38.2 33.6 39.1 31.9 39.1C30 39.1 28.9 38.2 28.6 36.8C28.4 35.7 27.4 35 26.3 35.2C25.2 35.4 24.5 36.4 24.7 37.5C25.3 40.3 27.3 42.1 29.5 42.6V43.5C29.5 44.9 30.6 46 32 46C33.4 46 34.5 44.9 34.5 43.5V42.5C37.1 41.9 38.8 39.8 38.8 36.9C38.8 33.6 36.2 32.1 32.6 31.2C30.1 30.5 29.5 29.8 29.5 28.6C29.5 27.4 30.5 26.6 32.1 26.6C33.6 26.6 34.5 27.3 34.8 28.4C35.1 29.5 36.2 30.1 37.3 29.8C38.4 29.5 39 28.4 38.7 27.3C38 25.1 36.5 23.8 34.5 23.4V22.5Z"
        fill="#FFFBEB"
      />
    </svg>
  );
}

function PoodContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<"coins" | "perks">("coins");
  const [coins, setCoins] = useState<number>(0);
  const [availablePoints, setAvailablePoints] = useState<number>(0);
  const [progressMinutes, setProgressMinutes] = useState<number>(0);
  const [totalMinutes, setTotalMinutes] = useState<number>(0);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [exchanging, setExchanging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  useEffect(() => {
    if (searchParams.get("success") === "1") {
      setSuccessMsg("Makse õnnestus! Coinid laekuvad sinu kontole mõne hetke jooksul.");
    }
  }, [searchParams]);

  async function fetchWallet() {
    try {
      const res = await fetch("/api/wallet");
      if (res.ok) {
        const data = await res.json();
        setCoins(data.coins ?? 0);
        setAvailablePoints(data.availablePoints ?? 0);
        setProgressMinutes(data.progressMinutes ?? 0);
        setTotalMinutes(data.playtimeMinutes ?? 0);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (status === "authenticated") {
      fetchWallet();
    }
  }, [status]);

  if (status === "loading" || !session?.user) {
    return null;
  }

  async function handleBuyCoins(packageId: string) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoadingId(packageId);

    try {
      const res = await fetch("/api/tebex/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: packageId }),
      });

      const data = (await res.json()) as { url?: string; error?: string };

      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Makselehe avamine ebaõnnestus.");
        setLoadingId(null);
        return;
      }

      window.location.href = data.url;
    } catch {
      setErrorMsg("Ühenduse viga. Proovi uuesti.");
      setLoadingId(null);
    }
  }

  async function handleBuyPerk(itemId: string) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoadingId(itemId);

    try {
      const res = await fetch("/api/wallet/spend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        newCoins?: number;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Ostmine ebaõnnestus.");
        setLoadingId(null);
        return;
      }

      if (typeof data.newCoins === "number") {
        setCoins(data.newCoins);
      }
      setSuccessMsg(data.message || "Ost sooritatud!");
      setLoadingId(null);
    } catch {
      setErrorMsg("Ühenduse viga. Proovi uuesti.");
      setLoadingId(null);
    }
  }

  async function handleExchangePoints() {
    if (availablePoints < 1 || exchanging) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setExchanging(true);

    try {
      const res = await fetch("/api/wallet/exchange", { method: "POST" });
      const data = (await res.json()) as {
        success?: boolean;
        claimedCoins?: number;
        newCoins?: number;
        remainingMinutes?: number;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Vahetamine ebaõnnestus.");
        setExchanging(false);
        return;
      }

      setCoins(data.newCoins ?? coins);
      setAvailablePoints(0);
      setTotalMinutes(data.remainingMinutes ?? (totalMinutes % 120));
      setSuccessMsg(`Vahetasid edukalt ${data.claimedCoins} mänguaja punkti coinideks!`);
      setExchanging(false);
    } catch {
      setErrorMsg("Ühenduse viga.");
      setExchanging(false);
    }
  }

  const progressPercent = Math.min(100, Math.round((progressMinutes / 120) * 100));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-10">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_45%),radial-gradient(ellipse_at_top_right,_rgba(244,63,94,0.14),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-7">
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/80 via-zinc-900/60 to-zinc-950/80 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                STREETS OF SAN ANDREAS
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Serveri <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">Pood</span>
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Toeta serveri arengut, kogu tasuta mänguaja punkte ja lunasta endale unikaalseid eeliseid.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3.5 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/15 to-amber-600/5 px-5 py-3 shadow-lg shadow-amber-500/5">
                <GoldCoinIcon className="h-9 w-9 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300/80">
                    Sinu saldo
                  </p>
                  <p className="text-lg font-black leading-tight text-white">
                    {coins} <span className="text-sm font-bold text-amber-400">coini</span>
                  </p>
                </div>
              </div>

              <Link
                href="/tickets"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              >
                <span>🎫</span>
                <span>Minu ticketid</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="inline-flex rounded-2xl border border-white/10 bg-zinc-900/70 p-1.5 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setActiveTab("coins")}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
              activeTab === "coins"
                ? "bg-gradient-to-r from-amber-500 to-amber-400 text-zinc-950 shadow-lg shadow-amber-500/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span>🪙</span>
            <span>Osta Coine</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("perks")}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
              activeTab === "perks"
                ? "bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-lg shadow-rose-600/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span>✨</span>
            <span>Serveri Eelised</span>
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 text-sm font-medium text-rose-200 backdrop-blur-md">
            ⚠️ {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-sm font-medium text-emerald-200 backdrop-blur-md">
            ✅ {successMsg}
          </div>
        )}

        {activeTab === "coins" && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COIN_PACKAGES.map((pkg) => {
              const isLoading = loadingId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 text-center backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 ${
                    pkg.featured
                      ? "border-amber-400/50 bg-gradient-to-b from-amber-500/15 via-zinc-900/80 to-zinc-950/90 shadow-2xl shadow-amber-500/10"
                      : "border-white/10 bg-zinc-900/60 shadow-xl hover:border-amber-400/40 hover:bg-zinc-900/80"
                  }`}
                >
                  {pkg.featured && (
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                  )}

                  <div>
                    <div className="flex min-h-[28px] justify-center">
                      {pkg.badge && (
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-black tracking-widest ring-1 ring-inset ${
                            pkg.featured
                              ? "bg-amber-400 text-zinc-950 ring-amber-300"
                              : "bg-amber-500/15 text-amber-300 ring-amber-500/30"
                          }`}
                        >
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <div className="relative mx-auto mt-5 flex h-24 w-24 items-center justify-center">
                      <div className="absolute inset-0 rounded-full bg-amber-400/20 blur-xl transition duration-300 group-hover:bg-amber-400/35" />
                      <GoldCoinIcon className="relative h-20 w-20 transition duration-300 group-hover:scale-110" />
                    </div>

                    <h2 className="mt-4 text-3xl font-black tracking-tight text-white">
                      {pkg.coins}
                    </h2>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
                      Coini
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                      {pkg.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      disabled={loadingId !== null}
                      onClick={() => handleBuyCoins(pkg.id)}
                      className={`flex w-full items-center justify-center rounded-xl px-4 py-3.5 text-sm font-black transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                        pkg.featured
                          ? "bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950 shadow-lg shadow-amber-500/30 hover:brightness-110"
                          : "bg-white/10 text-white hover:bg-amber-500 hover:text-zinc-950"
                      }`}
                    >
                      {isLoading ? "Avan Tebexit..." : `Osta ${pkg.price} eest`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "perks" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PERK_ITEMS.map((item) => {
              const isLoading = loadingId === item.id;
              const canAfford = coins >= item.coinCost;
              return (
                <div
                  key={item.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 ${
                    item.featured
                      ? "border-rose-500/50 bg-gradient-to-b from-rose-500/15 via-zinc-900/80 to-zinc-950/90 shadow-2xl shadow-rose-500/10"
                      : "border-white/10 bg-zinc-900/60 shadow-xl hover:border-rose-500/40 hover:bg-zinc-900/80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                        {item.category}
                      </span>
                      <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-rose-300 ring-1 ring-inset ring-rose-500/30">
                        {item.badge}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-black text-white transition group-hover:text-rose-400">
                      {item.title}
                    </h2>

                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {item.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs text-zinc-300">
                      {item.features.map((feat, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-[10px] text-rose-400">
                            ✓
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                          Maksumus
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <GoldCoinIcon className="h-5 w-5" />
                          <span className="text-xl font-black text-white">{item.coinCost}</span>
                          <span className="text-xs font-bold text-amber-400">coini</span>
                        </div>
                      </div>
                      <span className="rounded-lg bg-white/5 px-2.5 py-1 text-[11px] font-bold text-zinc-400">
                        {item.duration}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={loadingId !== null}
                      onClick={() => handleBuyPerk(item.id)}
                      className={`mt-4 flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                        canAfford
                          ? "bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-lg shadow-rose-600/25 hover:brightness-110"
                          : "bg-white/10 text-zinc-300 hover:bg-rose-600 hover:text-white"
                      }`}
                    >
                      {isLoading ? "Töötlen ostu..." : `Lunasta (${item.coinCost} coini)`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MÄNGUAJA PUNKTIDE RIBA KOOS MÄNGUTUNDIDEGA */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-gradient-to-r from-zinc-900/90 via-zinc-900/80 to-amber-950/20 p-6 shadow-xl backdrop-blur-xl">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-2xl shadow-inner">
                ⏱️
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-black text-white">Mänguaja preemiad</h3>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    2 tundi = 1 coin
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Kogutud mänguaeg:{" "}
                  <span className="font-bold text-amber-300">
                    {hours} t {mins} min
                  </span>{" "}
                  • Järgmise punktini:{" "}
                  <span className="font-bold text-zinc-200">{progressMinutes} / 120 min</span>
                </p>

                <div className="mt-2 h-2 w-full max-w-md overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-5 border-t border-white/10 pt-4 lg:justify-end lg:border-t-0 lg:pt-0">
              <div className="flex items-center gap-2">
                <GoldCoinIcon className="h-7 w-7" />
                <div>
                  <p className="text-lg font-black leading-none text-white">{availablePoints}</p>
                  <p className="text-[11px] font-semibold text-zinc-400">valmis punkti</p>
                </div>
              </div>

              <button
                type="button"
                disabled={availablePoints < 1 || exchanging}
                onClick={handleExchangePoints}
                className="rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-sm font-black text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {exchanging
                  ? "Vahetan..."
                  : `Vaheta ${availablePoints > 0 ? availablePoints : ""} coiniks`}
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-4 text-center text-xs text-zinc-500 backdrop-blur-md">
          Makse käib turvaliselt Tebexi kaudu. Coinid laekuvad kontole automaatselt mõne minuti jooksul pärast makset.
        </div>
      </div>
    </div>
  );
}

export default function PoodPage() {
  return (
    <Suspense fallback={null}>
      <PoodContent />
    </Suspense>
  );
}
