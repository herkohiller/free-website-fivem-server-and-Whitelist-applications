"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { RuleCategoryDTO, RuleSectionDTO } from "@/lib/rules";

function matchesSearch(section: RuleSectionDTO, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  const hay = `${section.code} ${section.title} ${section.content}`.toLowerCase();
  return hay.includes(q);
}

function ChevronIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      className={`h-4 w-4 shrink-0 transition ${open ? "rotate-90" : ""} ${className ?? "text-zinc-500"}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ListIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-4 w-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3-3" strokeLinecap="round" />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RulesPageClient({ initialCategories }: { initialCategories: RuleCategoryDTO[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    initialCategories[0]?.id ?? null
  );
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<string>>(() => {
    const first = initialCategories[0]?.id;
    return new Set(first ? [first] : []);
  });
  const [search, setSearch] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/rules");
      if (!res.ok) return;
      const data = (await res.json()) as RuleCategoryDTO[];
      setCategories(data);
      if (activeCategoryId && !data.some((c) => c.id === activeCategoryId)) {
        setActiveCategoryId(data[0]?.id ?? null);
        setSelectedSectionId(null);
      }
    } catch {
      /* ignore */
    }
  }, [activeCategoryId]);

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
    if (hash && categories.some((c) => c.id === hash)) {
      setActiveCategoryId(hash);
      setExpandedCategoryIds((prev) => new Set(prev).add(hash));
      setSelectedSectionId(null);
    }
  }, [categories]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === activeCategoryId) ?? null,
    [categories, activeCategoryId]
  );

  const selectedSection = useMemo(() => {
    if (!selectedSectionId) return null;
    for (const c of categories) {
      const s = c.sections.find((x) => x.id === selectedSectionId);
      if (s) return s;
    }
    return null;
  }, [categories, selectedSectionId]);

  const filteredSections = useMemo(() => {
    if (!activeCategory) return [];
    return activeCategory.sections.filter((s) => matchesSearch(s, search));
  }, [activeCategory, search]);

  const searchMatchesCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    return categories.filter((c) => {
      if (c.title.toLowerCase().includes(q)) return true;
      return c.sections.some((s) => matchesSearch(s, search));
    });
  }, [categories, search]);

  function toggleCategoryExpand(id: string) {
    setExpandedCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectCategory(id: string, collapseDetail = true) {
    setActiveCategoryId(id);
    setExpandedCategoryIds((prev) => new Set(prev).add(id));
    if (collapseDetail) setSelectedSectionId(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`);
    }
  }

  function openSection(section: RuleSectionDTO, categoryId: string) {
    setActiveCategoryId(categoryId);
    setExpandedCategoryIds((prev) => new Set(prev).add(categoryId));
    setSelectedSectionId(section.id);
  }

  const sidebarCategories = searchMatchesCategories ?? categories;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-8">
      {/* Taustapilt ja värvilised kumad nagu Serveri Poe lehel */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_45%),radial-gradient(ellipse_at_top_right,_rgba(244,63,94,0.14),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-5xl space-y-6 pb-12">
        {/* ÜLEMINE PÄIS - Serveri Poe stiilis */}
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/80 via-zinc-900/60 to-zinc-950/80 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                KOGUKONNA STANDARDID
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Serveri{" "}
                <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                  reeglid
                </span>
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Ametlik reeglite nimekiri. Otsi teema järgi — RDM, metagaming, Discord ja muu.
              </p>
            </div>

            <div className="relative w-full shrink-0 lg:max-w-xs">
              <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Otsi reegleid (nt RDM, meta…)"
                className="w-full rounded-2xl border border-white/10 bg-zinc-950/80 py-2.5 pl-10 pr-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/25"
              />
            </div>
          </div>
        </header>

        {search.trim() && searchMatchesCategories && searchMatchesCategories.length === 0 ? (
          <p className="rounded-3xl border border-white/10 bg-zinc-900/55 px-4 py-8 text-center text-sm text-zinc-400 backdrop-blur-xl">
            Otsingule vastavaid reegleid ei leitud.
          </p>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-8">
          <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
            <p className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-400">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-zinc-900/70 text-rose-400">
                <ListIcon />
              </span>
              Kategooriad
            </p>
            <div className="rounded-3xl border border-white/10 bg-zinc-900/55 p-2.5 shadow-xl backdrop-blur-xl">
              {categories.length === 0 ? (
                <p className="px-3 py-5 text-sm leading-relaxed text-zinc-400">
                  Reeglite kategooriaid pole veel lisatud. Peakorraldajad saavad neid lisada jaotises{" "}
                  <Link href="/admin" className="text-rose-400 underline-offset-2 hover:underline">
                    Admin → Reeglid
                  </Link>
                  .
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {sidebarCategories.map((cat) => {
                    const expanded = expandedCategoryIds.has(cat.id);
                    const active = cat.id === activeCategoryId;
                    return (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onClick={() => {
                            toggleCategoryExpand(cat.id);
                            selectCategory(cat.id, true);
                          }}
                          className={`flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm transition ${
                            active && !selectedSectionId
                              ? "bg-rose-600/15 font-semibold text-white ring-1 ring-inset ring-rose-500/35"
                              : "text-zinc-300 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <ChevronIcon open={expanded} className={active ? "text-rose-400" : "text-zinc-500"} />
                          <span className="min-w-0 flex-1 truncate font-semibold">{cat.title}</span>
                          <span className="shrink-0 rounded-lg border border-white/10 bg-zinc-950/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-zinc-400">
                            {cat.sections.length}
                          </span>
                        </button>
                        {expanded ? (
                          <ul className="ml-2 mt-1 space-y-0.5 border-l-2 border-white/10 pl-3">
                            {cat.sections.map((s) => {
                              const isSectionActive = selectedSectionId === s.id;
                              return (
                                <li key={s.id}>
                                  <button
                                    type="button"
                                    onClick={() => openSection(s, cat.id)}
                                    className={`relative w-full rounded-xl px-2.5 py-2 text-left text-sm transition ${
                                      isSectionActive
                                        ? "bg-zinc-800/90 font-medium text-white ring-1 ring-rose-500/45"
                                        : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                                    }`}
                                  >
                                    {isSectionActive ? (
                                      <span
                                        className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-rose-500"
                                        aria-hidden
                                      />
                                    ) : null}
                                    <span className="block pl-1">
                                      {s.code ? (
                                        <span className="font-mono text-xs text-zinc-500">{s.code}</span>
                                      ) : null}
                                      {s.code ? <span className="text-zinc-600"> · </span> : null}
                                      {s.title}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          <section className="min-w-0 space-y-4">
            {!activeCategory ? (
              <div className="rounded-3xl border border-white/10 bg-zinc-900/55 p-8 text-center text-sm text-zinc-400 backdrop-blur-xl">
                Vali vasakult kategooria, et reegleid sirvida.
              </div>
            ) : selectedSection ? (
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedSectionId(null)}
                  className="mb-5 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-zinc-900/60 px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:border-white/25 hover:bg-zinc-800/80 hover:text-white"
                >
                  <ArrowLeftIcon />
                  Alamkategooriad
                </button>

                <div className="mb-6 space-y-1.5">
                  {selectedSection.code ? (
                    <p className="font-mono text-sm text-zinc-400 sm:text-base">{selectedSection.code}</p>
                  ) : null}
                  <h2 className="text-2xl font-extrabold tracking-tight text-rose-400 sm:text-3xl">
                    {selectedSection.title}
                  </h2>
                </div>

                <div className="rounded-3xl border border-rose-500/25 bg-zinc-900/55 p-6 shadow-2xl shadow-rose-500/5 backdrop-blur-xl sm:p-8">
                  <div className="whitespace-pre-wrap text-base leading-relaxed text-zinc-200 sm:text-lg sm:leading-8">
                    {selectedSection.content.trim() || (
                      <span className="text-base text-zinc-500 sm:text-lg">
                        Sisu puudub — administraatorid saavad teksti lisada jaotises Admin → Reeglid.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-400">Alamkategooriad</p>
                  <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" aria-hidden />
                </div>
                {filteredSections.length === 0 ? (
                  <p className="rounded-3xl border border-white/10 bg-zinc-900/55 py-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
                    Selles kategoorias ei leitud otsingule vastavaid reegleid.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {filteredSections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => openSection(section, activeCategory.id)}
                        className="group flex min-h-[5.75rem] items-center gap-4 rounded-3xl border border-white/10 bg-zinc-900/55 p-5 text-left shadow-lg backdrop-blur-xl transition hover:border-rose-500/45 hover:bg-zinc-900/80"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-zinc-950/70 text-zinc-400 transition group-hover:border-rose-500/45 group-hover:bg-rose-500/10 group-hover:text-rose-400">
                          <svg
                            className="h-5 w-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            aria-hidden
                          >
                            <path d="M10 8l6 4-6 4V8z" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-bold leading-snug text-rose-400 sm:text-lg group-hover:text-rose-300">
                            {section.title}
                          </span>
                          {section.code ? (
                            <span className="mt-1 block font-mono text-xs text-zinc-400 sm:text-sm">{section.code}</span>
                          ) : null}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        <p className="pt-4 text-center text-xs text-zinc-500">
          Sisu hallatakse admin-paneelis.{" "}
          <button type="button" onClick={() => void refresh()} className="text-rose-400 hover:underline">
            Värskenda nimekirja
          </button>
        </p>
      </div>
    </div>
  );
}
