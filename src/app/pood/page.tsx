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
};

type PerkItem = {
  id: string;
  category: string;
  title: string;
  description: string;
  coinCost: number;
  duration: string;
  badge: string;
  features: Array<string>;
};

const COIN_PACKAGES: Array<CoinPackage> = [
  {
    id: "coins-100",
    coins: 100,
    title: "100 Coini",
    description: "Piisav kogus näiteks teise karakteri avamiseks.",
    price: "10.00 €",
  },
  {
    id: "coins-150",
    coins: 150,
    title: "150 Coini",
    description: "Piisav kogus Ped Characteri soetamiseks.",
    price: "15.00 €",
  },
  {
    id: "coins-200",
    coins: 200,
    title: "200 Coini",
    description: "Piisav kogus unikaalse imporditud sõiduki jaoks.",
    price: "20.00 €",
    badge: "POPULAARSEIM",
  },
  {
    id: "coins-300",
    coins: 300,
    title: "300 Coini",
    description: "Piisav kogus privaatse Maja MLO tellimiseks.",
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

function PoodContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<"coins" | "perks">("coins");
  const [coins, setCoins] = useState<number>(0);
  const [availablePoints, setAvailablePoints] = useState<number>(0);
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
      setSuccessMsg("Makse õnnestus! Coinid laekuvad kontole mõne hetke jooksul.");
    }
  }, [searchParams]);

  async function fetchWallet() {
    try {
      const res = await fetch("/api/wallet");
      if (res.ok) {
        const data = await res.json();
        setCoins(data.coins ?? 0);
        setAvailablePoints(data.availablePoints ?? 0);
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
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Vahetamine ebaõnnestus.");
        setExchanging(false);
        return;
      }

      setCoins(data.newCoins ?? coins);
      setAvailablePoints(0);
      setSuccessMsg(`Vahetasid edukalt ${data.claimedCoins} mänguaja punkti coinideks!`);
      setExchanging(false);
    } catch {
      setErrorMsg("Ühenduse viga.");
      setExchanging(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-8">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(244,63,94,0.12),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-rose-500/15 px-3 py-0.5 text-xs font-semibold text-rose-300 ring-1 ring-inset ring-rose-500/30">
                STREETS OF SAN ANDREAS
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
              Serveri <span className="text-rose-500">Pood</span>
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Osta coine või vaheta mänguaega ning lunasta endale serveri eeliseid.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5">
              <span className="text-lg">🪙</span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80">
                  Sinu saldo
                </p>
                <p className="text-sm font-black text-amber-300">{coins} coini</p>
              </div>
            </div>

            <Link
              href="/tickets"
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 hover:text-white"
            >
              🎫 Minu ticketid
            </Link>
          </div>
        </header>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("coins")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "coins"
                ? "bg-rose-600 text-white shadow-lg shadow-rose-600/25"
                : "border border-white/10 bg-zinc-900/60 text-zinc-300 hover:bg-white/10"
            }`}
          >
            🪙 Osta Coine
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("perks")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "perks"
                ? "bg-rose-600 text-white shadow-lg shadow-rose-600/25"
                : "border border-white/10 bg-zinc-900/60 text-zinc-300 hover:bg-white/10"
            }`}
          >
            ✨ Serveri Eelised (Coinide eest)
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200">
            ⚠️ {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-sm text-emerald-200">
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
                  className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-zinc-900/60 p-6 text-center shadow-xl backdrop-blur-xl transition duration-300 hover:border-amber-500/40 hover:bg-zinc-900/80"
                >
                  <div>
                    <div className="flex min-h-[26px] justify-center">
                      {pkg.badge && (
                        <span className="rounded-full bg-amber-500/15 px-3 py-0.5 text-[11px] font-bold tracking-wider text-amber-300 ring-1 ring-inset ring-amber-500/30">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <div className="mx-auto mt-4 flex h-20 w-20 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-4xl shadow-inner">
                      🪙
                    </div>

                    <h2 className="mt-4 text-2xl font-black text-white">
                      {pkg.coins}
                    </h2>
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      Coini
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                      {pkg.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      disabled={loadingId !== null}
                      onClick={() => handleBuyCoins(pkg.id)}
                      className="flex w-full items-center justify-center rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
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
              return (
                <div
                  key={item.id}
                  className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-zinc-900/60 p-6 shadow-xl backdrop-blur-xl transition duration-300 hover:border-rose-500/40 hover:bg-zinc-900/80"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                        {item.category}
                      </span>
                      <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-rose-300 ring-1 ring-inset ring-rose-500/30">
                        {item.badge}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-bold text-white transition group-hover:text-rose-400">
                      {item.title}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {item.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-300">
                      {item.features.map((feat, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                          Hind
                        </p>
                        <p className="text-2xl font-black text-amber-400">
                          🪙 {item.coinCost}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-zinc-400">
                        {item.duration}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={loadingId !== null}
                      onClick={() => handleBuyPerk(item.id)}
                      className="mt-4 flex w-full items-center justify-center rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoading ? "Töötlen ostu..." : `Lunasta (${item.coinCost} coini)`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-amber-500/25 bg-zinc-900/75 p-5 shadow-xl backdrop-blur-xl sm:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-xl">
              ⏱️
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Mänguaja punktid</h3>
              <p className="text-xs text-zinc-400">
                2 tundi serveris = 1 punkt (1 coin). Mängi serveris ja teeni tasuta coine!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-lg font-black text-amber-400">{availablePoints}</span>{" "}
              <span className="text-xs text-zinc-400">punkti</span>
            </div>

            <button
              type="button"
              disabled={availablePoints < 1 || exchanging}
              onClick={handleExchangePoints}
              className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-black text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {exchanging
                ? "Vahetan..."
                : `Vaheta ${availablePoints > 0 ? availablePoints : ""} coiniks`}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-4 text-center text-xs text-zinc-400 backdrop-blur-md">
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
