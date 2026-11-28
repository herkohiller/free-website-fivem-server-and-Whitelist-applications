"use client";

import { useState, useRef } from "react";

interface CitizenIdCardProps {
  inGameName: string;
  age: number | string;
  citizenCode: string;
}

export function CitizenIdCard({
  inGameName,
  age,
  citizenCode,
}: CitizenIdCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -14;
    const rotateY = ((x - centerX) / centerX) * 14;

    setRotate({ x: rotateX, y: rotateY });
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div style={{ perspective: "1000px" }} className="select-none">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
          transition:
            glare.opacity === 0
              ? "transform 0.5s ease-out"
              : "transform 0.08s ease-out",
        }}
        className="relative cursor-grab overflow-hidden rounded-2xl border border-rose-500/35 bg-gradient-to-br from-zinc-900 via-zinc-950 to-rose-950/45 p-4 shadow-2xl active:cursor-grabbing"
      >
        {/* HOLOGRAMMI / VALGUSE PEEGELDUS */}
        <div
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.16), transparent 65%)`,
          }}
        />

        {/* ID-KAARDI ÜLEMINE RIBA */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-rose-400">
              SAN ANDREAS
            </p>
            <p className="text-xs font-extrabold tracking-wide text-white">
              ISIKUTUNNISTUS
            </p>
          </div>
          {/* Kiibi ikoon */}
          <div className="h-6 w-8 rounded-md border border-amber-400/40 bg-gradient-to-br from-amber-300/30 to-amber-600/20 p-1">
            <div className="h-full w-full rounded-[2px] border border-amber-300/30" />
          </div>
        </div>

        {/* ID-KAARDI KESKOSA: PORTREE + ANDMED */}
        <div className="relative z-10 mt-3.5 flex items-center gap-3">
          <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-400">
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-9 w-9 text-zinc-400"
            >
              <path
                fillRule="evenodd"
                d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-zinc-500">
                NIMI / NAME
              </p>
              <p className="truncate text-xs font-extrabold uppercase text-white">
                {inGameName}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[9px] uppercase tracking-wider text-zinc-500">
                  VANUS
                </p>
                <p className="text-[11px] font-bold text-zinc-200">{age} a</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-wider text-zinc-500">
                  DOK. NR
                </p>
                <p className="font-mono text-[11px] font-bold text-rose-300">
                  {citizenCode}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ALUMINE MASINLOETAV RIBA */}
        <div className="relative z-10 mt-3.5 border-t border-white/10 pt-2 font-mono text-[9px] tracking-widest text-zinc-500">
          IDSSA&lt;&lt;{citizenCode}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        </div>
      </div>
    </div>
  );
}
