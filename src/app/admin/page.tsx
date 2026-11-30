"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminApplicationList } from "@/components/admin-application-list";
import { AdminStaffApplicationList } from "@/components/admin-staff-application-list";
import { AdminRulesManager } from "@/components/admin-rules-manager";
import { AdminMembersList } from "@/components/admin-members-list";
import { AdminBrandingSettings } from "@/components/admin-branding-settings";
import { AdminAuditLogList } from "@/components/admin-audit-log-list";

type AdminTab =
  | "whitelist"
  | "staff"
  | "rules"
  | "members"
  | "branding"
  | "logs";

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "whitelist", label: "Whitelist avaldused" },
  { id: "staff", label: "Meeskonna avaldused" },
  { id: "rules", label: "Reeglid" },
  { id: "members", label: "Liikmed" },
  { id: "branding", label: "Bränding ja välimus" },
  { id: "logs", label: "Auditilogid" },
];

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("whitelist");

  const user = session?.user as
    | { isAdmin?: boolean; adminType?: string | null }
    | undefined;
  const isAdmin = Boolean(user?.isAdmin);
  const isFullAdmin =
    user?.adminType === "owner" ||
    user?.adminType === "full" ||
    !user?.adminType;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || status === "loading") return;
    if (status === "unauthenticated") {
      router.replace("/api/auth/signin/discord?callbackUrl=/admin");
    } else if (!isAdmin) {
      router.replace("/");
    }
  }, [mounted, status, isAdmin, router]);

  if (status === "loading" || !mounted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-zinc-400">Administraatori paneeli laadimine...</p>
      </div>
    );
  }

  if (!session || !isAdmin) return null;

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

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
              JUHTKOND
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Administraatori{" "}
              <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                paneel
              </span>
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
              Halda whitelist- ja meeskonna avaldusi, serveri reegleid, liikmeid ja veebilehe välimust.
            </p>
          </div>
        </header>

        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-md shadow-rose-600/20"
                  : "border border-white/10 bg-zinc-900/55 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-white/10 bg-zinc-900/55 p-6 shadow-2xl backdrop-blur-xl">
          {activeTab === "whitelist" && <AdminApplicationList />}
          {activeTab === "staff" && <AdminStaffApplicationList />}
          {activeTab === "rules" && <AdminRulesManager />}
          {activeTab === "members" && (
            <AdminMembersList isFullAdmin={isFullAdmin} />
          )}
          {activeTab === "branding" && <AdminBrandingSettings />}
          {activeTab === "logs" && <AdminAuditLogList />}
        </div>
      </div>
    </div>
  );
}
