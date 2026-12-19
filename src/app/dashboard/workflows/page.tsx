import Link from "next/link";
import {
  ArrowRight, Bell, CheckCircle2, CircleSlash, Clock, Inbox, Play, Pause, Trash2, Webhook, Workflow, XCircle,
} from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { ACTIONS, TRIGGERS, listRuns, listWorkflows } from "@/lib/workflows";
import { deleteWorkflowAction, toggleWorkflowAction } from "@/app/actions/workflows";
import { formatDateTime, parseJson, timeAgo } from "@/lib/utils";
import ConfirmActionButton from "@/components/ConfirmActionButton";
import WorkflowComposer from "@/components/dashboard/WorkflowComposer";

export const metadata = { title: "Automations" };
export const dynamic = "force-dynamic";

const RUN_STYLES: Record<string, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  success: { label: "Success", className: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  failed: { label: "Failed", className: "bg-red-100 text-red-800", icon: XCircle },
  skipped: { label: "Skipped", className: "bg-ink/8 text-muted", icon: CircleSlash },
};

function triggerLabel(value: string): string {
  return TRIGGERS.find((t) => t.value === value)?.label ?? value;
}
function actionLabel(value: string): string {
  return ACTIONS.find((a) => a.value === value)?.label ?? value;
}

export default async function WorkflowsPage() {
  const { tenant } = await requireTenant();
  const [workflows, runs] = await Promise.all([listWorkflows(tenant.id), listRuns(tenant.id, 30)]);
  const activeCount = workflows.filter((w) => w.enabled).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="label">Automations</p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Let the studio handle the follow-up</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Connect a trigger to an action. When a visitor submits a form or you add a module record, the studio
          notifies your team or calls your webhook — no code needed.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold">
              Your automations <span className="text-muted">({workflows.length})</span>
            </h3>
            {workflows.length > 0 && (
              <span className="chip bg-emerald-100 text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {activeCount} active
              </span>
            )}
          </div>

          {workflows.length === 0 ? (
            <div className="panel flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun/40 text-ink">
                <Workflow size={26} />
              </span>
              <h4 className="mt-4 font-display text-2xl font-semibold">No automations yet</h4>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Start with the classic: get a notification whenever a website form is submitted.
              </p>
              <Link href="/dashboard/enquiries" className="btn-outline btn-sm mt-5 min-h-10 px-4">
                <Inbox size={14} /> See enquiries first
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {workflows.map((wf) => {
                const config = parseJson<{ title?: string; body?: string; url?: string }>(wf.config, {});
                const isWebhook = wf.action_type === "webhook";
                return (
                  <article key={wf.id} className="panel p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-lg font-semibold leading-tight">{wf.name}</h4>
                          <span className={`chip ${wf.enabled ? "bg-emerald-100 text-emerald-800" : "bg-ink/8 text-muted"}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${wf.enabled ? "bg-emerald-500" : "bg-ink/40"}`} />
                            {wf.enabled ? "Active" : "Paused"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted">Created {timeAgo(wf.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <form action={toggleWorkflowAction}>
                          <input type="hidden" name="id" value={wf.id} />
                          <input type="hidden" name="enabled" value={wf.enabled ? "0" : "1"} />
                          <button type="submit" className="btn-outline btn-sm min-h-10">
                            {wf.enabled ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Resume</>}
                          </button>
                        </form>
                        <ConfirmActionButton
                          action={deleteWorkflowAction}
                          fields={{ id: wf.id }}
                          confirm={`Delete the automation “${wf.name}”?`}
                          label={<><Trash2 size={13} /> Delete</>}
                          className="btn-danger btn-sm min-h-10"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 rounded-xl border border-line bg-paper p-3 text-sm sm:flex-row sm:items-center">
                      <span className="inline-flex min-h-8 items-center gap-2 rounded-lg bg-cream px-2.5 py-1.5 font-medium">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand">When</span>
                        {triggerLabel(wf.trigger_type)}
                      </span>
                      <ArrowRight size={15} className="hidden shrink-0 text-muted sm:block" aria-hidden="true" />
                      <span className="inline-flex min-h-8 items-center gap-2 rounded-lg bg-cream px-2.5 py-1.5 font-medium">
                        {isWebhook ? <Webhook size={14} className="text-moss" /> : <Bell size={14} className="text-moss" />}
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand">Then</span>
                        {actionLabel(wf.action_type)}
                      </span>
                    </div>

                    <div className="mt-3 text-sm text-ink-soft">
                      {isWebhook ? (
                        <p className="truncate font-mono text-xs text-muted">
                          POST {config.url || "—"}
                        </p>
                      ) : (
                        <div className="rounded-xl border border-line bg-cream px-3.5 py-2.5">
                          <p className="text-xs font-semibold text-ink">{config.title || "New activity"}</p>
                          {config.body && <p className="mt-0.5 text-xs text-muted">{config.body}</p>}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <WorkflowComposer />

          <div className="panel overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Clock size={17} />
              </span>
              <div>
                <p className="font-semibold">Recent runs</p>
                <p className="text-xs text-muted">Last {runs.length} {runs.length === 1 ? "activity" : "activities"}</p>
              </div>
            </div>
            {runs.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="font-semibold">No runs yet</p>
                <p className="mt-1 text-sm text-muted">
                  Active automations record a run whenever their trigger fires.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {runs.map((run) => {
                  const style = RUN_STYLES[run.status] ?? RUN_STYLES.skipped;
                  const Icon = style.icon;
                  return (
                    <li key={run.id} className="flex items-start gap-3 px-5 py-3">
                      <Icon
                        size={16}
                        className={run.status === "success" ? "mt-0.5 shrink-0 text-emerald-600" : run.status === "failed" ? "mt-0.5 shrink-0 text-red-600" : "mt-0.5 shrink-0 text-muted"}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold">{run.workflow_name || "Workflow"}</p>
                          <span className={`chip ${style.className}`}>{style.label}</span>
                        </div>
                        {run.detail && <p className="mt-0.5 break-words text-xs text-muted">{run.detail}</p>}
                        <p className="mt-1 text-[11px] text-muted" title={formatDateTime(run.created_at)}>
                          {timeAgo(run.created_at)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
