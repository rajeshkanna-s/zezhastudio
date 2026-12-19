import { getDb } from "./db";
import type { WorkflowRow, WorkflowRunRow } from "./types";

import { ACTIONS, TRIGGERS } from "./workflowOptions";

export { ACTIONS, TRIGGERS };

export interface WorkflowConfig {
  title?: string;
  body?: string;
  url?: string;
}

export function listWorkflows(tenantId: number): WorkflowRow[] {
  return getDb().prepare(`SELECT * FROM workflows WHERE tenant_id = ? ORDER BY id DESC`).all(tenantId) as WorkflowRow[];
}

export function createWorkflow(
  tenantId: number,
  input: { name: string; trigger_type: string; action_type: string; config: WorkflowConfig; enabled?: boolean }
): number {
  if (!input.name.trim()) throw new Error("Give the workflow a name");
  if (!TRIGGERS.some((t) => t.value === input.trigger_type)) throw new Error("Pick a trigger");
  if (!ACTIONS.some((a) => a.value === input.action_type)) throw new Error("Pick an action");
  if (input.action_type === "webhook") {
    const url = (input.config.url || "").trim();
    if (!/^https?:\/\/.+/i.test(url)) throw new Error("Enter a valid webhook URL starting with http:// or https://");
  }
  if (input.action_type === "notify" && !(input.config.title || "").trim()) {
    throw new Error("Notification title is required");
  }
  const info = getDb()
    .prepare(
      `INSERT INTO workflows (tenant_id, name, trigger_type, action_type, config, enabled, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      tenantId,
      input.name.trim(),
      input.trigger_type,
      input.action_type,
      JSON.stringify(input.config),
      input.enabled === false ? 0 : 1,
      new Date().toISOString()
    );
  return Number(info.lastInsertRowid);
}

export function toggleWorkflow(tenantId: number, id: number, enabled: boolean): void {
  getDb().prepare(`UPDATE workflows SET enabled = ? WHERE id = ? AND tenant_id = ?`).run(enabled ? 1 : 0, id, tenantId);
}

export function deleteWorkflow(tenantId: number, id: number): void {
  getDb().prepare(`DELETE FROM workflows WHERE id = ? AND tenant_id = ?`).run(id, tenantId);
}

export function listRuns(tenantId: number, limit = 30): WorkflowRunRow[] {
  return getDb()
    .prepare(`SELECT * FROM workflow_runs WHERE tenant_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`)
    .all(tenantId, limit) as WorkflowRunRow[];
}

function fill(template: string | undefined, context: Record<string, unknown>): string {
  return (template || "").replace(/\{(\w+)\}/g, (_, key) => {
    const v = context[key];
    return v == null ? "" : String(v);
  });
}

function logRun(tenantId: number, workflow: WorkflowRow, status: "success" | "failed" | "skipped", detail: string) {
  getDb()
    .prepare(
      `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(tenantId, workflow.id, workflow.name, status, detail, new Date().toISOString());
}

export async function runWorkflows(tenantId: number, trigger: string, context: Record<string, unknown>): Promise<void> {
  const db = getDb();
  const workflows = db
    .prepare(`SELECT * FROM workflows WHERE tenant_id = ? AND trigger_type = ? AND enabled = 1`)
    .all(tenantId, trigger) as WorkflowRow[];

  for (const wf of workflows) {
    let config: WorkflowConfig = {};
    try {
      config = JSON.parse(wf.config || "{}");
    } catch {
      config = {};
    }
    if (wf.action_type === "notify") {
      try {
        db.prepare(`INSERT INTO notifications (tenant_id, title, body, read, created_at) VALUES (?, ?, ?, 0, ?)`).run(
          tenantId,
          fill(config.title, context) || "New activity",
          fill(config.body, context) || null,
          new Date().toISOString()
        );
        logRun(tenantId, wf, "success", "Created 1 team notification");
      } catch (err) {
        logRun(tenantId, wf, "failed", err instanceof Error ? err.message : "Notification failed");
      }
    } else if (wf.action_type === "webhook") {
      const url = (config.url || "").trim();
      if (!/^https?:\/\//i.test(url)) {
        logRun(tenantId, wf, "failed", "Webhook URL is missing or invalid");
        continue;
      }
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json", "user-agent": "ZezhaBusinessStudio/1.0" },
          body: JSON.stringify({ tenant_id: tenantId, trigger, workflow: wf.name, sent_at: new Date().toISOString(), data: context }),
          signal: AbortSignal.timeout(6000),
        });
        logRun(tenantId, wf, res.ok ? "success" : "failed", `POST ${url} → HTTP ${res.status}`);
      } catch (err) {
        logRun(tenantId, wf, "failed", `POST ${url} failed: ${err instanceof Error ? err.message : "network error"}`);
      }
    }
  }
}
