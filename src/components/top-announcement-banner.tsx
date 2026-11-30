"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface TopAnnouncementBannerProps {
  enabled: boolean;
  messages: Array<string>;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

export function TopAnnouncementBanner({
  enabled,
  messages,
  ctaLabel,
  ctaUrl,
}: TopAnnouncementBannerProps) {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  const validMessages = messages.filter((m) => m.trim().length > 0);

  useEffect(() => {
    if (validMessages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % validMessages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [validMessages.length]);

  if (!enabled || dismissed || validMessages.length === 0) {
    return null;
  }

  const currentMessage = validMessages[index % validMessages.length];

  return (
    <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/80 via-zinc-900/60 to-zinc-950/80 px-5 py-3.5 shadow-2xl backdrop-blur-2xl">
      {/* Värvilised kumad nagu Serveri Poe lehel */}
      <div className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full bg-rose-500/15 blur-2xl" />
      <div className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-amber-500/15 blur-2xl" />

      <div className="relative flex min-w-0 flex-1 items-center gap-3">
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
          TEADAANNE
        </span>

        <p className="truncate bg-gradient-to-r from-white via-zinc-100 to-amber-200 bg-clip-text text-xs font-bold text-transparent sm:text-sm">
          {currentMessage}
        </p>
      </div>

      <div className="relative flex shrink-0 items-center gap-2">
        {ctaLabel && ctaUrl ? (
          <Link
            href={ctaUrl}
            target={ctaUrl.startsWith("http") ? "_blank" : undefined}
            rel={ctaUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            className="rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-3.5 py-1.5 text-xs font-black text-white shadow-md shadow-rose-600/20 transition hover:opacity-95"
          >
            {ctaLabel} →
          </Link>
        ) : null}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Sulge teadaanne"
          className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
