"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type CustomOrder = {
  id: string;
  icCode: string;
  title: string;
  orderLink: string;
  createdAt: string;
};

export default function EritellimusPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAdmin = (session?.user as { isAdmin?: boolean } | undefined)?.isAdmin;

  const [orders, setOrders] = useState<Array<CustomOrder>>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [icCode, setIcCode] = useState("");
  const [title, setTitle] = useState("");
  const [orderLink, setOrderLink] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  async function loadOrders() {
    try {
      const res = await fetch("/api/eritellimus");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setOrders(data);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    if (status === "authenticated") {
      loadOrders();
    }
  }, [status]);

  if (status === "loading" || !session?.user) {
    return null;
  }

  async function handleAddOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);

    try {
      const res = await fetch("/api/eritellimus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ icCode, title, orderLink }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Lisamine ebaõnnestus.");
        setSaving(false);
        return;
      }

      setOrders((prev) => [data, ...prev]);
      setIcCode("");
      setTitle("");
      setOrderLink("");
      setSuccessMsg("Eritellimus lisati nimekirja!");
      setSaving(false);
    } catch {
      setErrorMsg("Ühenduse viga.");
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Kas oled kindel, et soovid selle eritellimuse eemaldada?")) return;
    try {
      const res = await fetch(`/api/eritellimus?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // ignore
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-8 sm:py-10">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20 blur-sm"
        style={{ backgroundImage: "url('/taust2.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_45%),radial-gradient(ellipse_at_top_right,_rgba(244,63,94,0.14),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-7">
        {/* PÄIS - Serveri Poe stiilis */}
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
                Eritellimused
              </span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
              Siin on ülevaade kõigist serverisse soetatud unikaalsetest eritellimustest, sõidukitest ja MLO-dest.
            </p>
          </div>
        </header>

        {/* ADMINI LISAMISVORM (nähtav ainult adminitele) */}
        {isAdmin && (
          <form
            onSubmit={handleAddOrder}
            className="space-y-4 rounded-3xl border border-amber-400/30 bg-zinc-900/80 p-6 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-amber-300">
                ⚙️ Admin: Lisa uus eritellimus nimekirja
              </h2>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs font-medium text-rose-200">
                ⚠️ {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs font-medium text-emerald-200">
                ✅ {successMsg}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  Mängija IC isikukood *
                </label>
                <input
                  type="text"
                  required
                  value={icCode}
                  onChange={(e) => setIcCode(e.target.value)}
                  placeholder="Nt. 39504120014"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  Eritellimuse nimetus *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nt. Imporditud Sõiduk / Maja MLO"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  Eritellimuse link *
                </label>
                <input
                  type="url"
                  required
                  value={orderLink}
                  onChange={(e) => setOrderLink(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-400/50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-sm font-black text-zinc-950 shadow-lg transition hover:opacity-95 disabled:opacity-50"
            >
              {saving ? "Lisan..." : "+ Lisa nimekirja"}
            </button>
          </form>
        )}

        {/* OSTETUD ERITELLIMUSTE NIMEKIRI */}
        {loadingList ? (
          <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
            Eritellimuste laadimine...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-10 text-center text-sm text-zinc-400">
            Hetkel ei ole veel ühtegi eritellimust lisatud.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orders.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl backdrop-blur-xl transition hover:border-amber-400/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                      IC: {item.icCode}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="text-xs font-semibold text-rose-400 hover:text-rose-300"
                      >
                        Kustuta
                      </button>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-black text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Lisatud {new Date(item.createdAt).toLocaleDateString("et-EE")}
                  </p>
                </div>

                <a
                  href={item.orderLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:border-rose-400/50 hover:bg-rose-500/15"
                >
                  <span>Ava eritellimus</span>
                  <span>↗</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
