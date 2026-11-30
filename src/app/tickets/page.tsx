"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Array<any>>(new Array());
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUserId, setCurrentUserId] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Üldine abi");
  const [priority, setPriority] = useState("Normaalne");
  const [description, setDescription] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/tickets");
      if (res.ok) {
        const data = await res.json();
        setTickets(Array.isArray(data.tickets) ? data.tickets : new Array());
        setIsAdmin(Boolean(data.isAdmin));
        setCurrentUserId(data.currentUserId || "");
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTickets();
    const interval = setInterval(() => {
      fetchTickets();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, priority, description, evidenceUrl }),
    });
    if (res.ok) {
      setShowModal(false);
      setTitle("");
      setDescription("");
      setEvidenceUrl("");
      fetchTickets();
    }
    setLoading(false);
  };

  const handleClaim = async (id: string) => {
    await fetch(`/api/tickets/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CLAIM" }),
    });
    fetchTickets();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Kas oled kindel, et soovid selle ticketi jäädavalt kustutada?")) return;
    const res = await fetch(`/api/tickets/${id}`, { method: "DELETE" });
    if (res.ok) fetchTickets();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OOTEL":
        return <span className="px-3 py-1 text-xs rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">• Ootel</span>;
      case "KASUTAJA_VASTUS":
        return <span className="px-3 py-1 text-xs rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">• Kasutaja vastuse ootel</span>;
      case "ADMIN_VASTUS":
        return <span className="px-3 py-1 text-xs rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">• Admini vastuse ootel</span>;
      default:
        return <span className="px-3 py-1 text-xs rounded-full bg-red-500/10 text-red-400 border border-red-500/20">• Suletud</span>;
    }
  };

  const filteredTickets = tickets.filter((t: any) => {
    if (filter === "UNCLAIMED") return !t.claimedById && t.status !== "SULETUD";
    if (filter === "MINE") return t.claimedById === currentUserId;
    if (filter === "CLOSED") return t.status === "SULETUD";
    return true;
  });

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-8">
      {/* Taustapilt ja värvilised kumad nagu Serveri Poe lehel */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_45%),radial-gradient(ellipse_at_top_right,_rgba(244,63,94,0.14),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-6">
        {/* PÄISE KAART - Serveri Poe stiilis */}
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/80 via-zinc-900/60 to-zinc-950/80 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                KASUTAJATUGI
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                {isAdmin ? (
                  <>
                    Kõik{" "}
                    <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                      ticketid (Admin)
                    </span>
                  </>
                ) : (
                  <>
                    Minu{" "}
                    <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                      ticketid
                    </span>
                  </>
                )}
              </h1>
              <p className="mt-1.5 text-sm text-zinc-400">
                Vajad abi või märkasid viga? Ava uus ticket ja meeskond vastab esimesel võimalusel.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-rose-600/20 transition hover:opacity-95"
            >
              + Uus ticket
            </button>
          </div>
        </header>

        {/* Admini filtrid */}
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: `Kõik (${tickets.length})` },
              { id: "UNCLAIMED", label: "Claimimata" },
              { id: "MINE", label: "Minu claimitud" },
              { id: "CLOSED", label: "Suletud" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
                  filter === tab.id
                    ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-md shadow-rose-600/20"
                    : "border border-white/10 bg-zinc-900/60 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Ticketite nimekiri */}
        <div className="space-y-3 rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
          {filteredTickets.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">Ühtegi ticketit ei leitud.</p>
          ) : (
            filteredTickets.map((t: any) => (
              <div
                key={t.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/60 p-4 transition hover:border-amber-400/30 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {t.ticketNumber && (
                      <span className="rounded-md border border-rose-500/25 bg-rose-500/15 px-2 py-0.5 font-mono text-xs font-bold text-rose-300">
                        #{t.ticketNumber}
                      </span>
                    )}
                    <span className="rounded-md bg-white/5 px-2.5 py-0.5 text-xs text-zinc-300">{t.category}</span>
                    <h3 className="font-bold text-white">{t.title}</h3>
                    {t.claimedBy ? (
                      <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-400">
                        ✋ Vastutaja: {t.claimedBy.username}
                      </span>
                    ) : (
                      isAdmin &&
                      t.status !== "SULETUD" && (
                        <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-zinc-400">
                          Claimimata
                        </span>
                      )
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    Loodud: {new Date(t.createdAt).toLocaleDateString("et-EE")} • Autor: {t.user?.username}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {getStatusBadge(t.status)}

                  {isAdmin && !t.claimedBy && t.status !== "SULETUD" && (
                    <button
                      onClick={() => handleClaim(t.id)}
                      className="rounded-xl border border-emerald-500/30 bg-emerald-600/20 px-3 py-1.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-600/30"
                    >
                      Claimi
                    </button>
                  )}

                  <Link
                    href={`/tickets/${t.id}`}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-bold text-zinc-200 transition hover:bg-white/10 hover:text-white"
                  >
                    Vaata
                  </Link>

                  {isAdmin && (
                    <button
                      onClick={() => handleDelete(t.id)}
                      title="Kustuta ticket"
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-400 transition hover:bg-rose-500/20"
                    >
                      Kustuta
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Uue ticketi modaalaken */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-zinc-900 p-6 shadow-2xl">
            <h2 className="mb-4 text-xl font-black text-white">Ava uus ticket</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-zinc-400">Kategooria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-rose-500/50"
                  >
                    <option value="Üldine abi">Üldine abi</option>
                    <option value="Kaebus / Report">Kaebus / Report</option>
                    <option value="Pood / Eritellimus">Pood / Eritellimus</option>
                    <option value="Bug / Viga">Bug / Viga</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-zinc-400">Prioriteet</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-rose-500/50"
                  >
                    <option value="Madal">Madal</option>
                    <option value="Normaalne">Normaalne</option>
                    <option value="Kiire">Kiire</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-400">Pealkiri *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Lühike kokkuvõte probleemist..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-400">Kirjeldus *</label>
                <textarea
                  required
                  rows={4}
                  maxLength={5000}
                  placeholder="Kirjelda oma muret võimalikult täpselt..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-400">Tõendi / pildi / video link (valikuline)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-500/50"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-zinc-400 transition hover:text-white"
                >
                  Tühista
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-5 py-2 text-sm font-black text-white shadow-lg transition hover:opacity-95 disabled:opacity-50"
                >
                  {loading ? "Loon..." : "Esita ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
