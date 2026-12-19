import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Bell, CheckCircle2, Clock, Database, ExternalLink, FileText,
  Inbox, LayoutTemplate, Rocket, Sparkles, Workflow,
} from "lucide-react";
import { requireTenant } from "@/lib/auth";
import {
  countUnreadNotifications, getDraftSnapshot, getEnquiryCounts, getLive, getPages,
  getPublications, listEnquiries, listNotifications, getTheme, markNotificationsRead,
} from "@/lib/site";
import { listModules } from "@/lib/modules";
import { listWorkflows } from "@/lib/workflows";
import { getTemplate } from "@/lib/templates";
import { STATUS_LABELS, formatDateTime, timeAgo } from "@/lib/utils";
import { FONTS } from "@/lib/types";
import CopyButton from "@/components/CopyButton";
import { markNotificationsReadAction } from "@/app/actions/site";

function greeting(): string {
  const h = new Date().getUTCHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const STATUS_STYLES: Record<string, string> = {
  new: "bg-brand/12 text-brand",
  contacted: "bg-moss/10 text-moss",
  closed: "bg-ink/8 text-muted",
};

export default async function DashboardOverview({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { user, tenant } = await requireTenant();
  const { welcome } = await searchParams;

  const [pages, counts, allEnquiries, modules, workflows, notifications, unread, live, draft, publications] =
    await Promise.all([
      getPages(tenant.id),
      getEnquiryCounts(tenant.id),
      listEnquiries(tenant.id),
      listModules(tenant.id),
      listWorkflows(tenant.id),
      listNotifications(tenant.id, 8),
      countUnreadNotifications(tenant.id),
      getLive(tenant.id),
      getDraftSnapshot(tenant.id),
      getPublications(tenant.id),
    ]);
  const home = pages.find((p) => p.is_home) ?? pages[0];
  const enquiries = allEnquiries.slice(0, 5);
  const recordCount = modules.reduce((sum, m) => sum + m.record_count, 0);
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(live?.snapshot ?? null) && !!live;
  const theme = getTheme(tenant);
  const tpl = getTemplate(tenant.template_id);
  const firstName = user.name.split(" ")[0];

  const stats = [
    {
      label: "Live version",
      value: live ? `v${live.publication.version}` : "Draft",
      sub: live ? (hasChanges ? "You have unpublished edits" : `Published ${timeAgo(live.publication.created_at)}`) : "Publish to go live",
      icon: Rocket,
      href: "/dashboard/publish",
      tone: "bg-brand text-white",
    },
    {
      label: "New enquiries",
      value: String(counts.new),
      sub: `${counts.total} total received`,
      icon: Inbox,
      href: "/dashboard/enquiries",
      tone: "bg-moss text-cream",
    },
    {
      label: "Module records",
      value: String(recordCount),
      sub: `${modules.length} ${modules.length === 1 ? "module" : "modules"}`,
      icon: Database,
      href: "/dashboard/modules",
      tone: "bg-sun text-ink",
    },
    {
      label: "Pages",
      value: String(pages.length),
      sub: `${publications.length} ${publications.length === 1 ? "version" : "versions"} published`,
      icon: FileText,
      href: "/dashboard/pages",
      tone: "bg-ink text-cream",
    },
  ];

  const checklist = [
    {
      title: "Make the homepage sound like you",
      text: "Open the editor and update the headline, photos and sections.",
      href: home ? `/builder/${home.id}` : "/dashboard/pages",
      cta: "Open editor",
      done: false,
    },
    {
      title: "Set up your first automation",
      text: "Notify your team or call a webhook whenever a form is submitted.",
      href: "/dashboard/workflows",
      cta: "Add automation",
      done: workflows.length > 0,
    },
    {
      title: "Share your live site",
      text: `Send customers to /s/${tenant.slug} — or copy the link below.`,
      href: `/s/${tenant.slug}`,
      cta: "Open live site",
      done: !!live && !hasChanges,
    },
  ];

  return (
    <div className="space-y-6">
      {welcome === "1" && live && (
        <div className="relative overflow-hidden rounded-2xl bg-moss px-5 py-6 text-cream sm:px-7">
          <div className="absolute inset-0 dotgrid opacity-[0.15]" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream/15 text-sun">
                <Sparkles size={20} />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold">Your site is live!</p>
                <p className="mt-1 max-w-xl text-sm text-cream/75">
                  {tenant.name} was published as version {live.publication.version} with {live.snapshot.pages.length} pages. Now make it yours — every section and colour is editable.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {home && (
                <Link href={`/builder/${home.id}`} className="btn-primary btn-sm px-4 py-2.5">
                  Start editing <ArrowRight size={14} />
                </Link>
              )}
              <a href={`/s/${tenant.slug}`} target="_blank" rel="noreferrer" className="btn btn-sm border border-cream/30 px-4 py-2.5 text-cream hover:bg-cream/10">
                View live site <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label">Overview</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {greeting()}, {firstName}.
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Here is what is happening at <span className="font-semibold text-ink">{tenant.name}</span> today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {home && (
            <Link href={`/builder/${home.id}`} className="btn-ink btn-sm px-4 py-2.5">
              Edit homepage <ArrowRight size={14} />
            </Link>
          )}
          {live && (
            <a href={`/s/${tenant.slug}`} target="_blank" rel="noreferrer" className="btn-outline btn-sm px-4 py-2.5">
              View live site <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="panel group p-5 transition hover:border-ink/30 hover:shadow-sm">
            <div className="flex items-start justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tone}`}>
                <s.icon size={18} />
              </span>
              <ArrowUpRight size={16} className="text-muted transition group-hover:text-ink" />
            </div>
            <p className="mt-4 font-display text-3xl font-semibold leading-none">{s.value}</p>
            <p className="mt-1.5 text-sm font-semibold">{s.label}</p>
            <p className="mt-0.5 text-xs text-muted">{s.sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          {/* Site card */}
          <section className="panel overflow-hidden">
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
              <div
                className="relative flex h-32 w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl p-4 sm:w-48"
                style={{ background: theme.background, color: theme.ink, fontFamily: FONTS[theme.headingFont].stack }}
              >
                {tpl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tpl.featuredImage} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: theme.dark ? 0.5 : 0.8 }} />
                )}
                <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent, ${theme.background} 95%)` }} />
                <span
                  className="relative inline-block w-fit px-2 py-0.5 font-sans text-[9px] font-bold uppercase tracking-wider"
                  style={{ background: theme.primary, color: theme.primaryInk }}
                >
                  {tpl?.categoryLabel ?? tenant.category}
                </span>
                <p className="relative text-lg font-semibold leading-tight">{tenant.name}</p>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="label">Your website</p>
                  <span className="chip bg-ink/5 text-[10px] text-muted">{tpl?.name ?? tenant.template_id} template</span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight">{tenant.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{tenant.tagline || "Add a tagline in Settings."}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <code className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink">/s/{tenant.slug}</code>
                  <CopyButton text={`/s/${tenant.slug}`} />
                  {home && (
                    <Link href={`/builder/${home.id}`} className="btn-primary btn-sm">
                      Edit pages <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-paper/60 px-5 py-3 text-xs text-muted sm:px-6">
              <span className="inline-flex items-center gap-1.5"><LayoutTemplate size={13} /> {pages.length} pages</span>
              <span className="inline-flex items-center gap-1.5"><Database size={13} /> {modules.length} modules · {recordCount} records</span>
              <span className="inline-flex items-center gap-1.5"><Workflow size={13} /> {workflows.filter((w) => w.enabled).length} active automations</span>
              <span className="inline-flex items-center gap-1.5"><Clock size={13} /> Updated {timeAgo(live?.publication.created_at ?? tenant.created_at)}</span>
            </div>
          </section>

          {/* Recent enquiries */}
          <section className="panel">
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h3 className="font-display text-xl font-semibold">Recent enquiries</h3>
                <p className="text-xs text-muted">Messages from your website forms</p>
              </div>
              <Link href="/dashboard/enquiries" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                View all <ArrowRight size={13} />
              </Link>
            </div>
            {enquiries.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-muted">
                No enquiries yet. Share your site and new messages will appear here.
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {enquiries.map((e) => (
                  <li key={e.id} className="flex items-start gap-3 px-5 py-3.5 sm:px-6">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/5 text-xs font-bold text-ink/70">
                      {(e.name || "?").trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-sm font-semibold">{e.name || "Anonymous"}</p>
                        <span className="text-xs text-muted">· {e.form_name}</span>
                        <span className={`chip ${STATUS_STYLES[e.status] ?? ""}`}>{STATUS_LABELS[e.status] ?? e.status}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted">{e.message || e.phone || e.email || "—"}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted">{timeAgo(e.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Checklist */}
          <section className="panel p-5 sm:p-6">
            <h3 className="font-display text-xl font-semibold">Next steps</h3>
            <p className="text-xs text-muted">A few things to get the most out of your studio</p>
            <ul className="mt-4 space-y-3">
              {checklist.map((c) => (
                <li key={c.title} className="rounded-xl border border-line bg-white/70 p-3.5">
                  <div className="flex items-start gap-2.5">
                    {c.done ? (
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                    ) : (
                      <span className="mt-0.5 h-[17px] w-[17px] shrink-0 rounded-full border-2 border-line" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold ${c.done ? "text-muted line-through" : ""}`}>{c.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{c.text}</p>
                      {!c.done && (
                        <Link href={c.href} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                          {c.cta} <ArrowRight size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Activity / notifications */}
          <section id="activity" className="panel scroll-mt-24 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-brand" />
                <h3 className="font-display text-xl font-semibold">Activity</h3>
                {unread > 0 && <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">{unread} new</span>}
              </div>
              {unread > 0 && (
                <form action={markNotificationsReadAction}>
                  <button type="submit" className="text-xs font-semibold text-muted hover:text-ink">Mark all read</button>
                </form>
              )}
            </div>
            <p className="text-xs text-muted">Notifications created by your automations</p>
            {notifications.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                Nothing yet. Automations that “send a team notification” show up here.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {notifications.map((n) => (
                  <li key={n.id} className={`rounded-xl border px-3.5 py-3 ${n.read ? "border-line bg-white/50" : "border-brand/25 bg-brand/[0.04]"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold leading-snug">{n.title}</p>
                      {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                    </div>
                    {n.body && <p className="mt-1 text-xs leading-relaxed text-muted">{n.body}</p>}
                    <p className="mt-1.5 text-[11px] text-muted" title={formatDateTime(n.created_at)}>{timeAgo(n.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {user.is_admin ? (
        <Link href="/admin" className="btn-ghost btn-sm text-muted">
          Super admin dashboard <ArrowRight size={13} />
        </Link>
      ) : null}
    </div>
  );
}
