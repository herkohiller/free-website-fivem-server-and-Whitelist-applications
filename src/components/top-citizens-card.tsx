"use client";

import { useEffect, useState } from "react";

export interface CitizenItem {
  id: string;
  name: string;
  sub: string;
  hours: number;
  avatar: string | null;
}

export function TopCitizensCard({
  initialCitizens,
  initialMyHours,
}: {
  initialCitizens: Array<CitizenItem>;
  initialMyHours: number;
}) {
  const [citizens, setCitizens] = useState<Array<CitizenItem>>(initialCitizens);
  const [myHours, setMyHours] = useState<number>(initialMyHours);

  useEffect(() => {
    const refreshLeaderboard = async () => {
      try {
        const res = await fetch("/api/top-citizens", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.citizens)) {
            setCitizens(data.citizens);
          }
          if (typeof data.myHours === "number") {
            setMyHours(data.myHours);
          }
        }
      } catch (err) {
        console.error("Edetabeli uuendamine ebaõnnestus:", err);
      }
    };

    const interval = setInterval(refreshLeaderboard, 60000);
    return () => clearInterval(interval);
  }, new Array());

  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">
            EDETABEL
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-white">
            TOP 10 kodanikku
          </h2>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {citizens.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">
            Andmed puuduvad
          </p>
        ) : (
          citizens.map((item, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                      rank === 1
                        ? "bg-amber-400/20 text-amber-300"
                        : rank === 2
                          ? "bg-zinc-300/20 text-zinc-200"
                          : rank === 3
                            ? "bg-orange-500/20 text-orange-300"
                            : "bg-white/5 text-zinc-500"
                    }`}
                  >
                    {rank}
                  </span>

                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt=""
                      className="h-7 w-7 shrink-0 rounded-full object-cover"
                    />
                  ) : null}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {item.name}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {item.sub}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
                  {item.hours}h
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* SINU MÄNGUTUNNID RIBA ALL SERVAS */}
      <div className="mt-4 flex items-center justify-between rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3">
        <span className="text-xs font-semibold text-rose-300">
          Sinu mängutunnid
        </span>
        <span className="font-mono text-sm font-bold text-white">
          {myHours} tundi
        </span>
      </div>
    </section>
  );
}
