"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, Database, ExternalLink, Inbox, LayoutDashboard, LogOut, Menu, PanelsTopLeft,
  Rocket, Settings, ShieldCheck, Workflow, X,
} from "lucide-react";
import Logo from "@/components/Logo";
import { logoutAction } from "@/app/actions/auth";
import { initials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  badge?: number;
}

function titleFor(pathname: string): string {
  if (pathname === "/dashboard") return "Overview";
  if (pathname.startsWith("/dashboard/pages")) return "Pages & editor";
  if (pathname.startsWith("/dashboard/enquiries")) return "Enquiries";
  if (pathname.startsWith("/dashboard/modules")) return "Modules";
  if (pathname.startsWith("/dashboard/workflows")) return "Automations";
  if (pathname.startsWith("/dashboard/publish")) return "Publish & versions";
  if (pathname.startsWith("/dashboard/settings")) return "Settings";
  if (pathname.startsWith("/admin")) return "Super admin";
  return "Studio";
}

export default function DashboardShell({
  user,
  tenant,
  counts,
  liveVersion,
  children,
}: {
  user: { name: string; email: string; isAdmin: boolean };
  tenant: { name: string; slug: string };
  counts: { enquiriesNew: number; unread: number; pages: number; modules: number };
  liveVersion: number | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const groups: Array<{ label: string; items: NavItem[] }> = [
    {
      label: "Site",
      items: [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/dashboard/pages", label: "Pages & editor", icon: PanelsTopLeft },
        { href: "/dashboard/enquiries", label: "Enquiries", icon: Inbox, badge: counts.enquiriesNew },
        { href: "/dashboard/modules", label: "Modules", icon: Database },
      ],
    },
    {
      label: "Grow",
      items: [
        { href: "/dashboard/workflows", label: "Automations", icon: Workflow },
        { href: "/dashboard/publish", label: "Publish & versions", icon: Rocket },
        { href: "/dashboard/settings", label: "Settings", icon: Settings },
      ],
    },
  ];
  if (user.isAdmin) {
    groups.push({ label: "Platform", items: [{ href: "/admin", label: "Super admin", icon: ShieldCheck }] });
  }

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-cream">
      <div className="flex h-[68px] items-center justify-between px-5">
        <Logo dark href="/dashboard" />
        <button type="button" className="text-cream-muted lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>

      <div className="px-4 pb-4">
        <div className="rounded-xl border border-cream/10 bg-cream/[0.06] p-3.5">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${tenant && liveVersion ? "bg-emerald-400" : "bg-sun"}`}
            />
            <p className="truncate text-sm font-semibold">{tenant.name}</p>
          </div>
          <p className="mt-1 truncate text-xs text-cream-muted">/s/{tenant.slug}</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream-muted">
            {liveVersion ? `Live · v${liveVersion}` : "Not published yet"}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-cream-muted">{g.label}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        active ? "bg-cream/12 text-cream" : "text-cream-muted hover:bg-cream/[0.06] hover:text-cream"
                      }`}
                    >
                      <item.icon size={17} className={active ? "text-sun" : "text-cream-muted"} />
                      <span className="flex-1">{item.label}</span>
                      {typeof item.badge === "number" && item.badge > 0 && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-cream/10 p-4">
        {liveVersion ? (
          <a
            href={`/s/${tenant.slug}`}
            target="_blank"
            rel="noreferrer"
            className="mb-3 flex items-center justify-between rounded-xl border border-cream/15 px-3.5 py-2.5 text-sm font-semibold text-cream transition hover:bg-cream/10"
          >
            View live site <ExternalLink size={14} />
          </a>
        ) : null}
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-cream-muted">{user.email}</p>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cream-muted transition hover:bg-cream/10 hover:text-cream" aria-label="Sign out" title="Sign out">
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line/80 bg-paper/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-cream lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <h1 className="truncate font-display text-xl font-semibold tracking-tight sm:text-2xl">{titleFor(pathname)}</h1>
            <span
              className={`chip hidden shrink-0 sm:inline-flex ${
                liveVersion ? "bg-sun text-ink" : "bg-sun/30 text-ink"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${liveVersion ? "bg-emerald-500" : "bg-ink/50"}`} />
              {liveVersion ? `Live · v${liveVersion}` : "Draft"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard#activity"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-cream text-ink/70 transition hover:border-ink/30 hover:text-ink"
              aria-label={counts.unread ? `${counts.unread} unread notifications` : "Notifications"}
            >
              <Bell size={17} />
              {counts.unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                  {counts.unread}
                </span>
              )}
            </Link>
            {liveVersion ? (
              <a href={`/s/${tenant.slug}`} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                <ExternalLink size={13} /> <span className="hidden sm:inline">View live site</span>
              </a>
            ) : null}
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
