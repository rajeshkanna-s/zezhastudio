import Link from "next/link";
import {
  Building2, Database, ExternalLink, FileText, Inbox, LogOut, Rocket, ShieldCheck, Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { getAdminStats, listTenants } from "@/lib/site";
import Logo from "@/components/Logo";
import { CATEGORIES } from "@/lib/types";
import { getTemplate } from "@/lib/templates";
import { formatDate, initials } from "@/lib/utils";

export const metadata = { title: "Super admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireAdmin();
  const stats = await getAdminStats();
  const tenants = await listTenants();
  const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label || id;

  const cards = [
    { label: "Businesses", value: stats.tenants, sub: `${stats.activeTenants} active`, icon: Building2, tone: "bg-brand/10 text-brand" },
    { label: "Accounts", value: stats.users, sub: "registered users", icon: Users, tone: "bg-moss/10 text-moss-deep" },
    { label: "Pages", value: stats.pages, sub: "across all sites", icon: FileText, tone: "bg-sun/30 text-ink" },
    { label: "Publications", value: stats.publications, sub: "versions published", icon: Rocket, tone: "bg-brand/10 text-brand" },
    { label: "Enquiries", value: stats.enquiries, sub: "captured leads", icon: Inbox, tone: "bg-moss/10 text-moss-deep" },
    { label: "Module records", value: stats.records, sub: "no-code datasets", icon: Database, tone: "bg-sun/30 text-ink" },
  ];

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo href="/admin" />
            <span className="chip bg-ink text-cream"><ShieldCheck size={12} /> Super admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className="btn-outline btn-sm">My dashboard</Link>
            <span className="hidden items-center gap-2 text-sm text-muted sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                {initials(user.name)}
              </span>
              {user.name}
            </span>
            <form action={logoutAction}>
              <button type="submit" className="btn-ghost btn-sm" title="Sign out">
                <LogOut size={15} />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div>
          <p className="label">Platform</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Super admin</h1>
          <p className="mt-1.5 text-sm text-muted">Every business, their live version and activity across the platform.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {cards.map((c) => (
            <div key={c.label} className="panel p-4">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.tone}`}>
                <c.icon size={17} />
              </span>
              <p className="mt-3 font-display text-3xl font-semibold leading-none">{c.value}</p>
              <p className="mt-1.5 text-sm font-semibold">{c.label}</p>
              <p className="text-xs text-muted">{c.sub}</p>
            </div>
          ))}
        </div>

        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="font-semibold">Businesses</p>
              <p className="text-xs text-muted">{tenants.length} tenant{tenants.length === 1 ? "" : "s"} on the platform</p>
            </div>
          </div>

          {tenants.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No businesses have signed up yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-line bg-paper/70 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <tr>
                    <th className="px-5 py-3">Business</th>
                    <th className="px-5 py-3">Owner</th>
                    <th className="px-5 py-3">Industry / template</th>
                    <th className="px-5 py-3">Site address</th>
                    <th className="px-5 py-3">Live</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {tenants.map((t) => (
                    <tr key={t.id} className="hover:bg-paper/40">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">{t.name}</p>
                        <p className="text-xs text-muted">Status: {t.status}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p>{t.owner_name}</p>
                        <p className="text-xs text-muted">{t.owner_email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p>{categoryLabel(t.category)}</p>
                        <p className="text-xs text-muted">{getTemplate(t.template_id)?.name || t.template_id}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">/s/{t.slug}</td>
                      <td className="px-5 py-3.5">
                        {t.live_version ? (
                          <span className="chip bg-emerald-100 text-emerald-800">v{t.live_version}</span>
                        ) : (
                          <span className="chip bg-sun/30 text-ink">Draft</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-muted">{formatDate(t.created_at)}</td>
                      <td className="px-5 py-3.5 text-right">
                        {t.live_version ? (
                          <a href={`/s/${t.slug}`} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                            View <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
