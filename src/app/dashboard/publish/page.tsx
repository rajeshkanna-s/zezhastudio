import Link from "next/link";
import {
  CheckCircle2, Clock, ExternalLink, History, Layers, RefreshCw, Rocket, RotateCcw, FileText, TriangleAlert,
} from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { getDraftSnapshot, getLive, getPublications, getLivePublicationId, snapshotSummary } from "@/lib/site";
import { publishFromDashboardAction, restoreDraftAction, rollbackAction } from "@/app/actions/site";
import ConfirmActionButton from "@/components/ConfirmActionButton";
import { cn, formatDateTime, parseJson } from "@/lib/utils";
import type { SiteSnapshot } from "@/lib/types";

export const metadata = { title: "Publish" };
export const dynamic = "force-dynamic";

export default async function PublishPage() {
  const { tenant } = await requireTenant();
  const [draft, live, publications, livePubId] = await Promise.all([
    getDraftSnapshot(tenant.id),
    getLive(tenant.id),
    getPublications(tenant.id),
    getLivePublicationId(tenant.id),
  ]);

  const draftSummary = draft ? snapshotSummary(draft) : { pages: 0, sections: 0 };
  const liveSummary = live ? snapshotSummary(live.snapshot) : null;
  const hasChanges = live
    ? JSON.stringify(draft) !== JSON.stringify(live.snapshot)
    : draftSummary.sections > 0;
  const nextVersion = (publications[0]?.version ?? 0) + 1;
  const canPublish = draftSummary.pages > 0 && draftSummary.sections > 0;

  return (
    <div className="space-y-6">
      <div>
        <p className="label">Launch</p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Publish &amp; versions</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Publish turns your current draft into a numbered version on the live site. Every version stays available to
          roll back to.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Draft card */}
        <div className="panel flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="label">Draft</p>
              <p className="mt-1 font-display text-2xl font-semibold">Your working copy</p>
            </div>
            <span className={cn("chip", hasChanges ? "bg-sun/30 text-ink" : "bg-emerald-100 text-emerald-800")}>
              {hasChanges ? "Unpublished changes" : "Matches live"}
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-line bg-paper px-3.5 py-2.5">
              <dt className="text-xs text-muted">Pages</dt>
              <dd className="mt-0.5 font-display text-xl font-semibold">{draftSummary.pages}</dd>
            </div>
            <div className="rounded-xl border border-line bg-paper px-3.5 py-2.5">
              <dt className="text-xs text-muted">Visible sections</dt>
              <dd className="mt-0.5 font-display text-xl font-semibold">{draftSummary.sections}</dd>
            </div>
          </dl>

          <form action={publishFromDashboardAction} className="mt-5 space-y-3">
            <label className="block">
              <span className="label">Release note (optional)</span>
              <input name="note" maxLength={140} placeholder="e.g. New menu photos and festive offer" className="input mt-1.5" />
            </label>
            <button type="submit" disabled={!canPublish} className="btn-primary btn-sm w-full justify-center px-4 py-3 disabled:cursor-not-allowed disabled:opacity-50">
              <Rocket size={15} />
              {live ? `Publish as v${nextVersion}` : "Publish first version"}
            </button>
            {!canPublish && (
              <p className="flex items-start gap-2 text-xs text-muted">
                <TriangleAlert size={14} className="mt-0.5 shrink-0 text-brand" />
                Add at least one page with a visible section before publishing.
              </p>
            )}
          </form>
        </div>

        {/* Live card */}
        <div className="panel flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="label">Live site</p>
              <p className="mt-1 font-display text-2xl font-semibold">
                {live ? `Version ${live.publication.version}` : "Not live yet"}
              </p>
            </div>
            <span className={cn("chip", live ? "bg-emerald-100 text-emerald-800" : "bg-sun/30 text-ink")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-emerald-500" : "bg-ink/50")} />
              {live ? "Live" : "Draft only"}
            </span>
          </div>

          {live ? (
            <>
              <p className="mt-2 text-sm text-muted">
                {liveSummary?.pages} pages · {liveSummary?.sections} visible sections · published{" "}
                {formatDateTime(live.publication.created_at)}
              </p>
              {live.publication.note && (
                <p className="mt-2 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm">
                  <span className="text-muted">Note:</span> {live.publication.note}
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Publish your draft to put the website online.</p>
          )}

          <div className="mt-auto flex flex-wrap gap-2 pt-5">
            <a href={`/s/${tenant.slug}`} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
              <ExternalLink size={13} /> Open live site
            </a>
            <Link href="/dashboard/pages" className="btn-ghost btn-sm">
              <FileText size={13} /> Manage pages
            </Link>
          </div>
        </div>
      </div>

      {/* Version history */}
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <History size={17} />
            </span>
            <div>
              <p className="font-semibold">Version history</p>
              <p className="text-xs text-muted">{publications.length} published version{publications.length === 1 ? "" : "s"}</p>
            </div>
          </div>
        </div>

        {publications.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-muted">
            No versions yet. Your first publish will appear here.
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {publications.map((pub) => {
              const snap = parseJson<SiteSnapshot | null>(pub.snapshot, null);
              const summary = snap ? snapshotSummary(snap) : { pages: 0, sections: 0 };
              const isLive = pub.id === livePubId;
              return (
                <li key={pub.id} className={cn("flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center", isLive && "bg-emerald-50")}>
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold",
                        isLive ? "bg-emerald-600 text-white" : "bg-paper text-ink/70"
                      )}
                    >
                      v{pub.version}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">Version {pub.version}</p>
                        {isLive && (
                          <span className="chip bg-emerald-100 text-emerald-800">
                            <CheckCircle2 size={11} /> Live now
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-sm text-muted">
                        {pub.note || "No release note"} · {formatDateTime(pub.created_at)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1"><Layers size={11} /> {summary.pages} pages</span>
                        <span className="inline-flex items-center gap-1"><Clock size={11} /> {summary.sections} sections</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    {!isLive && (
                      <ConfirmActionButton
                        action={rollbackAction}
                        fields={{ publicationId: pub.id }}
                        confirm={`Roll the live site back to version ${pub.version}? This publishes a new version using the content from v${pub.version}.`}
                        label={<><RotateCcw size={13} /> Roll back live</>}
                        className="btn-ink btn-sm"
                      />
                    )}
                    <ConfirmActionButton
                      action={restoreDraftAction}
                      fields={{ publicationId: pub.id }}
                      confirm={`Replace your current draft (pages and theme) with version ${pub.version}? Unpublished draft changes will be lost.`}
                      label={<><RefreshCw size={13} /> Restore to draft</>}
                      className="btn-outline btn-sm"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
