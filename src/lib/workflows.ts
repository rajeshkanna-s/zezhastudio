import { query, queryOne } from "./db";
import type { WorkflowRow, WorkflowRunRow } from "./types";
import { ACTIONS, TRIGGERS } from "./workflowOptions";

export { ACTIONS, TRIGGERS };

export interface WorkflowConfig {
  title?: string;
  body?: string;
  url?: string;
}

export async function listWorkflows(tenantId: number): Promise<WorkflowRow[]> {
  const res = await query<WorkflowRow>(`SELECT * FROM workflows WHERE tenant_id = $1 ORDER BY id DESC`, [tenantId]);
  return res.rows;
}

export async function createWorkflow(
  tenantId: number,
  input: { name: string; trigger_type: string; action_type: string; config: WorkflowConfig; enabled?: boolean }
): Promise<number> {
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
  const row = await queryOne<{ id: number }>(
    `INSERT INTO workflows (tenant_id, name, trigger_type, action_type, config, enabled, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [
      tenantId,
      input.name.trim(),
      input.trigger_type,
      input.action_type,
      JSON.stringify(input.config),
      input.enabled === false ? 0 : 1,
      new Date().toISOString(),
    ]
  );
  return Number(row!.id);
}

export async function toggleWorkflow(tenantId: number, id: number, enabled: boolean): Promise<void> {
  await query(`UPDATE workflows SET enabled = $1 WHERE id = $2 AND tenant_id = $3`, [enabled ? 1 : 0, id, tenantId]);
}

export async function deleteWorkflow(tenantId: number, id: number): Promise<void> {
  await query(`DELETE FROM workflows WHERE id = $1 AND tenant_id = $2`, [id, tenantId]);
}

export async function listRuns(tenantId: number, limit = 30): Promise<WorkflowRunRow[]> {
  const res = await query<WorkflowRunRow>(
    `SELECT * FROM workflow_runs WHERE tenant_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2`,
    [tenantId, limit]
  );
  return res.rows;
}

function fill(template: string | undefined, context: Record<string, unknown>): string {
  return (template || "").replace(/\{(\w+)\}/g, (_, key) => {
    const v = context[key];
    return v == null ? "" : String(v);
  });
}

async function logRun(
  tenantId: number,
  workflow: WorkflowRow,
  status: "success" | "failed" | "skipped",
  detail: string
) {
  await query(
    `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [tenantId, workflow.id, workflow.name, status, detail, new Date().toISOString()]
  );
}

export async function runWorkflows(tenantId: number, trigger: string, context: Record<string, unknown>): Promise<void> {
  const res = await query<WorkflowRow>(
    `SELECT * FROM workflows WHERE tenant_id = $1 AND trigger_type = $2 AND enabled = 1`,
    [tenantId, trigger]
  );

  for (const wf of res.rows) {
    let config: WorkflowConfig = {};
    try {
      config = JSON.parse(wf.config || "{}");
    } catch {
      config = {};
    }
    if (wf.action_type === "notify") {
      try {
        await query(
          `INSERT INTO notifications (tenant_id, title, body, read, created_at) VALUES ($1, $2, $3, 0, $4)`,
          [tenantId, fill(config.title, context) || "New activity", fill(config.body, context) || null, new Date().toISOString()]
        );
        await logRun(tenantId, wf, "success", "Created 1 team notification");
      } catch (err) {
        await logRun(tenantId, wf, "failed", err instanceof Error ? err.message : "Notification failed");
      }
    } else if (wf.action_type === "webhook") {
      const url = (config.url || "").trim();
      if (!/^https?:\/\//i.test(url)) {
        await logRun(tenantId, wf, "failed", "Webhook URL is missing or invalid");
        continue;
      }
      try {
        const resp = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json", "user-agent": "ZezhaBusinessStudio/1.0" },
          body: JSON.stringify({ tenant_id: tenantId, trigger, workflow: wf.name, sent_at: new Date().toISOString(), data: context }),
          signal: AbortSignal.timeout(6000),
        });
        await logRun(tenantId, wf, resp.ok ? "success" : "failed", `POST ${url} → HTTP ${resp.status}`);
      } catch (err) {
        await logRun(tenantId, wf, "failed", `POST ${url} failed: ${err instanceof Error ? err.message : "network error"}`);
      }
    }
  }
}
