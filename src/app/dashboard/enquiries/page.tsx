import Link from "next/link";
import { Inbox, Mail, Phone, Trash2, Calendar, Globe, ArrowRight } from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { getEnquiryCounts, listEnquiries } from "@/lib/site";
import { STATUS_LABELS, formatDateTime, timeAgo } from "@/lib/utils";
import { deleteEnquiryAction, updateEnquiryStatusAction } from "@/app/actions/site";
import ConfirmActionButton from "@/components/ConfirmActionButton";
import type { EnquiryRow } from "@/lib/types";

export const metadata = { title: "Enquiries" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "closed", label: "Closed" },
] as const;

const STATUS_STYLES: Record<string, string> = {
  new: "bg-brand/12 text-brand",
  contacted: "bg-moss/10 text-moss",
  closed: "bg-ink/8 text-muted",
};

function parseData(raw: string): Record<string, string> {
  try {
    const obj = JSON.parse(raw || "{}");
    if (!obj || typeof obj !== "object") return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj)) out[k] = v == null ? "" : String(v);
    return out;
  } catch {
    return {};
  }
}

function prettyKey(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { tenant } = await requireTenant();
  const sp = await searchParams;
  const status = FILTERS.some((f) => f.key === sp.status) ? sp.status! : "all";
  const query = (sp.q || "").trim().slice(0, 80);
  const [counts, all] = await Promise.all([getEnquiryCounts(tenant.id), listEnquiries(tenant.id)]);

  const q = query.toLowerCase();
  const visible: EnquiryRow[] = all.filter((e) => {
    if (status !== "all" && e.status !== status) return false;
    if (!q) return true;
    return [e.name, e.email, e.phone, e.message, e.form_name, e.page_slug]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  const countFor = (key: string) =>
    key === "all" ? counts.total : counts[key as "new" | "contacted" | "closed"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label">Enquiries</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Messages from your website</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Every form submission on {tenant.name} lands here. Mark what you have answered so nothing slips through.
          </p>
        </div>
        <Link href="/dashboard/workflows" className="btn-outline btn-sm w-fit px-4 py-2.5">
          Automate replies <ArrowRight size={14} />
        </Link>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-cream p-1.5">
          {FILTERS.map((f) => {
            const active = status === f.key;
            const params = new URLSearchParams();
            if (f.key !== "all") params.set("status", f.key);
            if (query) params.set("q", query);
            const href = params.toString() ? `/dashboard/enquiries?${params.toString()}` : "/dashboard/enquiries";
            return (
              <Link
                key={f.key}
                href={href}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition ${
                  active ? "bg-ink text-cream" : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {f.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${active ? "bg-cream/15 text-cream" : "bg-ink/8 text-muted"}`}>
                  {countFor(f.key)}
                </span>
              </Link>
            );
          })}
        </div>

        <form className="flex items-center gap-2" action="/dashboard/enquiries">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <label className="sr-only" htmlFor="enquiry-search">Search enquiries</label>
          <input
            id="enquiry-search"
            name="q"
            defaultValue={query}
            placeholder="Search name, email, message…"
            className="input w-full sm:w-72"
          />
          <button type="submit" className="btn-ink btn-sm min-h-10 px-4">Search</button>
        </form>
      </div>

      {visible.length === 0 ? (
        <div className="panel flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <Inbox size={26} />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold">
            {all.length === 0 ? "No enquiries yet" : "Nothing matches this view"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-muted">
            {all.length === 0
              ? "When a visitor sends a form on your site, their message appears here with contact details."
              : "Try a different status filter or clear the search."}
          </p>
          {all.length === 0 ? (
            <Link href="/dashboard/pages" className="btn-primary btn-sm mt-5 px-4 py-2.5">
              Check your contact form <ArrowRight size={14} />
            </Link>
          ) : (
            <Link href="/dashboard/enquiries" className="btn-outline btn-sm mt-5 px-4 py-2.5">
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          <p className="text-xs text-muted">
            Showing {visible.length} of {all.length} {all.length === 1 ? "enquiry" : "enquiries"}
          </p>
          {visible.map((e) => {
            const data = parseData(e.data);
            const extra = Object.entries(data).filter(
              ([k, v]) => v && !["name", "email", "phone", "message"].includes(k.toLowerCase()) && v !== e.message
            );
            const nextStatus = e.status === "new" ? "contacted" : e.status === "contacted" ? "closed" : "new";
            return (
              <article key={e.id} className="panel overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`chip ${STATUS_STYLES[e.status] ?? "bg-ink/8 text-muted"}`}>
                        {STATUS_LABELS[e.status] ?? e.status}
                      </span>
                      <span className="chip bg-paper text-muted">{e.form_name}</span>
                      {e.page_slug && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted">
                          <Globe size={12} /> /{e.page_slug}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold leading-tight">
                      {e.name || "Unnamed visitor"}
                    </h3>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted" title={formatDateTime(e.created_at)}>
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} /> {timeAgo(e.created_at)} · {formatDateTime(e.created_at)}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <form action={updateEnquiryStatusAction}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="status" value={nextStatus} />
                      <button type="submit" className="btn-outline btn-sm min-h-10">
                        Mark {STATUS_LABELS[nextStatus]?.toLowerCase() ?? nextStatus}
                      </button>
                    </form>
                    <ConfirmActionButton
                      action={deleteEnquiryAction}
                      fields={{ id: e.id }}
                      confirm="Delete this enquiry permanently?"
                      label={<><Trash2 size={13} /> Delete</>}
                      className="btn-danger btn-sm min-h-10"
                    />
                  </div>
                </div>

                <div className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_260px]">
                  <div className="min-w-0">
                    {e.message ? (
                      <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{e.message}</p>
                    ) : (
                      <p className="text-sm italic text-muted">No message included.</p>
                    )}
                    {extra.length > 0 && (
                      <dl className="mt-4 flex flex-wrap gap-2">
                        {extra.map(([k, v]) => (
                          <div key={k} className="rounded-lg border border-line bg-paper px-3 py-1.5 text-xs">
                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">{prettyKey(k)}</dt>
                            <dd className="mt-0.5 font-medium text-ink">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                  <div className="space-y-2 rounded-xl border border-line bg-paper p-3.5 text-sm">
                    <p className="label">Reach them</p>
                    {e.email ? (
                      <a href={`mailto:${e.email}`} className="flex min-h-9 items-center gap-2 break-all font-medium text-ink hover:text-brand">
                        <Mail size={14} className="shrink-0" /> {e.email}
                      </a>
                    ) : null}
                    {e.phone ? (
                      <a href={`tel:${e.phone}`} className="flex min-h-9 items-center gap-2 font-medium text-ink hover:text-brand">
                        <Phone size={14} className="shrink-0" /> {e.phone}
                      </a>
                    ) : null}
                    {!e.email && !e.phone && <p className="text-xs text-muted">No contact details were provided.</p>}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(["new", "contacted", "closed"] as const).map((s) => (
                        <form key={s} action={updateEnquiryStatusAction}>
                          <input type="hidden" name="id" value={e.id} />
                          <input type="hidden" name="status" value={s} />
                          <button
                            type="submit"
                            disabled={e.status === s}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-default ${
                              e.status === s ? "bg-ink text-cream" : "bg-cream text-muted hover:text-ink"
                            }`}
                          >
                            {STATUS_LABELS[s]}
                          </button>
                        </form>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
