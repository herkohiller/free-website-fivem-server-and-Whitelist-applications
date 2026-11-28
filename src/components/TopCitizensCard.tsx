"use client";

import { useEffect, useState } from "react";

interface Citizen {
  id: string;
  username: string;
  avatar: string | null;
  discordId: string;
  hours: number;
}

export function TopCitizensCard({ initialCitizens }: { initialCitizens: Citizen[] }) {
  const [citizens, setCitizens] = useState<Citizen[]>(initialCitizens);

  useEffect(() => {
    const fetchTopCitizens = async () => {
      try {
        const res = await fetch("/api/top-citizens", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setCitizens(data);
        }
      } catch (err) {
        console.error("Edetabeli uuendamine ebaõnnestus:", err);
      }
    };

    const interval = setInterval(fetchTopCitizens, 60000);
    return () => clearInterval(interval);
  }, []);

  const getRankBadgeStyle = (index: number) => {
    if (index === 0) return "bg-amber-500/20 text-amber-400 border-amber-500/40";
    if (index === 1) return "bg-zinc-300/20 text-zinc-200 border-zinc-300/40";
    if (index === 2) return "bg-orange-700/25 text-orange-400 border-orange-600/40";
    return "bg-white/5 text-zinc-400 border-white/10";
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
      <div className="mb-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          EDETABEL
        </p>
        <h2 className="text-lg font-bold text-white">TOP 10 kodanikku</h2>
      </div>

      <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
        {citizens.map((citizen, index) => {
          const avatarUrl = citizen.avatar
            ? citizen.avatar.startsWith("http")
              ? citizen.avatar
              : `https://discordapp.com{citizen.discordId}/${citizen.avatar}.png`
            : null;

          return (
            <div
              key={citizen.id}
              className="flex items-center justify-between rounded-2xl border border-white/5 bg-zinc-950/60 px-3.5 py-2.5 transition hover:border-white/15"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${getRankBadgeStyle(
                    index
                  )}`}
                >
                  {index + 1}
                </div>

                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={citizen.username}
                    className="h-9 w-9 shrink-0 rounded-full bg-zinc-800 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold uppercase text-zinc-300">
                    {citizen.username.slice(0, 2)}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {citizen.username}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {citizen.username}
                  </p>
                </div>
              </div>

              <div className="ml-3 shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-zinc-200">
                {citizen.hours}h
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

