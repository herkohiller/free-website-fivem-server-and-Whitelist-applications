"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EritellimusPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isikukood, setIsikukood] = useState("");
  const [tellimuseLink, setTellimuseLink] = useState("");
  const [lisainfo, setLisainfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  if (status === "loading" || !session?.user) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/eritellimus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isikukood, tellimuseLink, lisainfo }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Tellimuse saatmine ebaõnnestus.");
        setLoading(false);
        return;
      }

      setSuccessMsg("Eritellimus on edukalt edastatud! Meeskond vaatab selle peagi üle.");
      setIsikukood("");
      setTellimuseLink("");
      setLisainfo("");
      setLoading(false);
    } catch {
      setErrorMsg("Ühenduse viga. Proovi uuesti.");
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-10">
      {/* Taustapilt ja värvilised kumad täpselt nagu Poe lehel */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_45%),radial-gradient(ellipse_at_top_right,_rgba(244,63,94,0.14),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-4xl space-y-7">
        {/* Päis - identne Serveri Poe stiiliga */}
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/80 via-zinc-900/60 to-zinc-950/80 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
              STREETS OF SAN ANDREAS
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Serveri{" "}
              <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                Eritellimus
              </span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
              Esita oma imporditud sõiduki, Ped karakteri või MLO eritellimus. Sisesta oma mängusisene isikukood ja soovitud lingi aadress.
            </p>
          </div>
        </header>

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

        {/* Vormi kast */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
        >
          <div>
            <label className="block text-sm font-bold text-zinc-200">
              Mängija IC isikukood <span className="text-rose-400">*</span>
            </label>
            <p className="mt-0.5 text-xs text-zinc-400">
              Sinu mängusisese karakteri isikukood (mitte päriselu oma).
            </p>
            <input
              type="text"
              required
              value={isikukood}
              onChange={(e) => setIsikukood(e.target.value)}
              placeholder="Nt. 39504120014 või karakteri ID"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-zinc-200">
              Eritellimuse link <span className="text-rose-400">*</span>
            </label>
            <p className="mt-0.5 text-xs text-zinc-400">
              Link soovitud sõidukile, riietele või MLO-le (nt Tebex, GTA5-Mods vms).
            </p>
            <input
              type="url"
              required
              value={tellimuseLink}
              onChange={(e) => setTellimuseLink(e.target.value)}
              placeholder="https://..."
              className="mt-2 w-full rounded-2xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-zinc-200">
              Lisainfo (valikuline)
            </label>
            <textarea
              rows={3}
              value={lisainfo}
              onChange={(e) => setLisainfo(e.target.value)}
              placeholder="Nt. soovitud numbrimärk, asukoht kaardil või muu täpsustus..."
              className="mt-2 w-full rounded-2xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-white/25"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 px-6 py-3.5 text-sm font-black tracking-wide text-white shadow-lg shadow-rose-600/20 transition hover:opacity-95 disabled:opacity-50"
          >
            {loading ? "Saadan tellimust..." : "Saada eritellimus"}
          </button>
        </form>
      </div>
    </div>
  );
}

