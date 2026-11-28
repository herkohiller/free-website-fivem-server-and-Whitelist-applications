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
    <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/25 bg-gradient-to-r from-rose-950/40 via-zinc-900/75 to-zinc-900/75 px-4 py-3 shadow-lg backdrop-blur-xl">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300 ring-1 ring-inset ring-rose-500/30">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
          TEADAANNE
        </span>

        <p className="truncate text-xs font-medium text-zinc-200 sm:text-sm">
          {currentMessage}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {ctaLabel && ctaUrl ? (
          <Link
            href={ctaUrl}
            target={ctaUrl.startsWith("http") ? "_blank" : undefined}
            rel={ctaUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            className="rounded-xl bg-rose-600/90 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500"
          >
            {ctaLabel} →
          </Link>
        ) : null}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Sulge teadaanne"
          className="rounded-lg p-1 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-300"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
