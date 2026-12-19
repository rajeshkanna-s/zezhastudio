import { query, queryOne, withTx } from "./db";
import { slugify } from "./utils";
import type { ModuleFieldRow, ModuleRow } from "./types";

export interface ModuleRecordRow {
  id: number;
  tenant_id: number;
  module_id: number;
  data: string;
  created_at: string;
  updated_at: string;
}

export interface FieldInput {
  key?: string;
  label: string;
  type: ModuleFieldRow["type"];
  required?: boolean;
  options?: string | null;
}

export async function listModules(
  tenantId: number
): Promise<Array<ModuleRow & { record_count: number; field_count: number }>> {
  const res = await query<ModuleRow & { record_count: string | number; field_count: string | number }>(
    `SELECT m.*,
      (SELECT COUNT(*) FROM module_records r WHERE r.module_id = m.id) AS record_count,
      (SELECT COUNT(*) FROM module_fields f WHERE f.module_id = m.id) AS field_count
     FROM modules m WHERE m.tenant_id = $1 ORDER BY m.id ASC`,
    [tenantId]
  );
  return res.rows.map((r) => ({
    ...r,
    record_count: Number(r.record_count),
    field_count: Number(r.field_count),
  }));
}

export async function getModuleRow(tenantId: number, moduleId: number): Promise<ModuleRow | null> {
  return queryOne<ModuleRow>(`SELECT * FROM modules WHERE tenant_id = $1 AND id = $2`, [tenantId, moduleId]);
}

export async function getModuleFields(moduleId: number): Promise<ModuleFieldRow[]> {
  const res = await query<ModuleFieldRow>(
    `SELECT * FROM module_fields WHERE module_id = $1 ORDER BY sort ASC, id ASC`,
    [moduleId]
  );
  return res.rows;
}

export async function getModuleDetail(tenantId: number, moduleId: number): Promise<{
  module: ModuleRow;
  fields: ModuleFieldRow[];
  records: ModuleRecordRow[];
} | null> {
  const moduleRow = await getModuleRow(tenantId, moduleId);
  if (!moduleRow) return null;
  const [fields, recordsRes] = await Promise.all([
    getModuleFields(moduleId),
    query<ModuleRecordRow>(
      `SELECT * FROM module_records WHERE tenant_id = $1 AND module_id = $2 ORDER BY created_at DESC, id DESC`,
      [tenantId, moduleId]
    ),
  ]);
  return { module: moduleRow, fields, records: recordsRes.rows };
}

export async function listRecords(
  tenantId: number,
  moduleId: number,
  opts: { search?: string; limit?: number } = {}
): Promise<ModuleRecordRow[]> {
  const limit = Math.max(1, Math.min(opts.limit ?? 200, 500));
  const search = (opts.search ?? "").trim().toLowerCase();
  if (search) {
    const res = await query<ModuleRecordRow>(
      `SELECT * FROM module_records
       WHERE tenant_id = $1 AND module_id = $2 AND LOWER(data) LIKE $3
       ORDER BY created_at DESC, id DESC LIMIT $4`,
      [tenantId, moduleId, `%${search}%`, limit]
    );
    return res.rows;
  }
  const res = await query<ModuleRecordRow>(
    `SELECT * FROM module_records WHERE tenant_id = $1 AND module_id = $2 ORDER BY created_at DESC, id DESC LIMIT $3`,
    [tenantId, moduleId, limit]
  );
  return res.rows;
}

export async function firstModuleWithData(
  tenantId: number
): Promise<{ module: ModuleRow; fields: ModuleFieldRow[]; records: ModuleRecordRow[] } | null> {
  const mod = await queryOne<ModuleRow>(
    `SELECT m.* FROM modules m WHERE m.tenant_id = $1
     ORDER BY (SELECT COUNT(*) FROM module_records r WHERE r.module_id = m.id) DESC, m.id ASC LIMIT 1`,
    [tenantId]
  );
  if (!mod) return null;
  const [fields, records] = await Promise.all([
    getModuleFields(mod.id),
    listRecords(tenantId, mod.id, { limit: 24 }),
  ]);
  return { module: mod, fields, records };
}

function normalizeFields(
  input: FieldInput[]
): Array<{ key: string; label: string; type: ModuleFieldRow["type"]; required: number; options: string | null }> {
  const seen = new Set<string>();
  const out: Array<{ key: string; label: string; type: ModuleFieldRow["type"]; required: number; options: string | null }> = [];
  for (const f of input) {
    const label = (f.label || "").trim();
    if (!label) continue;
    let key = (f.key || slugify(label) || "field").replace(/-/g, "_");
    if (!/^[a-z][a-z0-9_]*$/.test(key)) key = `field_${out.length + 1}`;
    let candidate = key;
    let n = 2;
    while (seen.has(candidate)) candidate = `${key}_${n++}`;
    seen.add(candidate);
    out.push({
      key: candidate,
      label,
      type: f.type,
      required: f.required ? 1 : 0,
      options: f.options ? f.options.trim() : null,
    });
  }
  return out;
}

export async function createModule(
  tenantId: number,
  input: { name: string; singular?: string; description?: string; fields: FieldInput[] }
): Promise<number> {
  const fields = normalizeFields(input.fields);
  if (!input.name.trim()) throw new Error("Module name is required");
  if (fields.length === 0) throw new Error("Add at least one field");
  return withTx(async (tx) => {
    const info = await tx.query<{ id: number }>(
      `INSERT INTO modules (tenant_id, name, singular, description, created_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        tenantId,
        input.name.trim(),
        (input.singular || "").trim() || null,
        (input.description || "").trim() || null,
        new Date().toISOString(),
      ]
    );
    const moduleId = Number(info.rows[0]!.id);
    for (let i = 0; i < fields.length; i += 1) {
      const f = fields[i]!;
      await tx.query(
        `INSERT INTO module_fields (module_id, key, label, type, required, options, sort)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [moduleId, f.key, f.label, f.type, f.required, f.options, i]
      );
    }
    return moduleId;
  });
}

export async function updateModule(
  tenantId: number,
  moduleId: number,
  input: { name: string; singular?: string; description?: string; fields: FieldInput[] }
): Promise<void> {
  const moduleRow = await getModuleRow(tenantId, moduleId);
  if (!moduleRow) throw new Error("Module not found");
  const fields = normalizeFields(input.fields);
  if (!input.name.trim()) throw new Error("Module name is required");
  if (fields.length === 0) throw new Error("Add at least one field");
  await withTx(async (tx) => {
    await tx.query(`UPDATE modules SET name = $1, singular = $2, description = $3 WHERE id = $4 AND tenant_id = $5`, [
      input.name.trim(),
      (input.singular || "").trim() || null,
      (input.description || "").trim() || null,
      moduleId,
      tenantId,
    ]);
    await tx.query(`DELETE FROM module_fields WHERE module_id = $1`, [moduleId]);
    for (let i = 0; i < fields.length; i += 1) {
      const f = fields[i]!;
      await tx.query(
        `INSERT INTO module_fields (module_id, key, label, type, required, options, sort)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [moduleId, f.key, f.label, f.type, f.required, f.options, i]
      );
    }
  });
}

export async function deleteModule(tenantId: number, moduleId: number): Promise<void> {
  await query(`DELETE FROM modules WHERE id = $1 AND tenant_id = $2`, [moduleId, tenantId]);
}

function cleanRecordData(fields: ModuleFieldRow[], data: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of fields) {
    const raw = data[f.key];
    if (f.type === "checkbox") {
      out[f.key] = raw === true || raw === "true" || raw === "on" || raw === "1" ? "Yes" : "No";
    } else {
      out[f.key] = raw == null ? "" : String(raw).trim();
    }
  }
  return out;
}

export async function createRecord(
  tenantId: number,
  moduleId: number,
  data: Record<string, unknown>
): Promise<number> {
  const moduleRow = await getModuleRow(tenantId, moduleId);
  if (!moduleRow) throw new Error("Module not found");
  const fields = await getModuleFields(moduleId);
  for (const f of fields) {
    if (f.required && !String(data[f.key] ?? "").trim() && f.type !== "checkbox") {
      throw new Error(`${f.label} is required`);
    }
  }
  const now = new Date().toISOString();
  const row = await queryOne<{ id: number }>(
    `INSERT INTO module_records (tenant_id, module_id, data, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [tenantId, moduleId, JSON.stringify(cleanRecordData(fields, data)), now, now]
  );
  return Number(row!.id);
}

export async function updateRecord(
  tenantId: number,
  recordId: number,
  data: Record<string, unknown>
): Promise<void> {
  const rec = await queryOne<ModuleRecordRow>(`SELECT * FROM module_records WHERE id = $1 AND tenant_id = $2`, [
    recordId,
    tenantId,
  ]);
  if (!rec) throw new Error("Record not found");
  const fields = await getModuleFields(rec.module_id);
  for (const f of fields) {
    if (f.required && f.type !== "checkbox" && !String(data[f.key] ?? "").trim()) {
      throw new Error(`${f.label} is required`);
    }
  }
  await query(`UPDATE module_records SET data = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`, [
    JSON.stringify(cleanRecordData(fields, data)),
    new Date().toISOString(),
    recordId,
    tenantId,
  ]);
}

export async function deleteRecord(tenantId: number, recordId: number): Promise<void> {
  await query(`DELETE FROM module_records WHERE id = $1 AND tenant_id = $2`, [recordId, tenantId]);
}

export function recordTitle(fields: ModuleFieldRow[], data: Record<string, string>): string {
  const first = fields[0];
  const value = first ? data[first.key] : "";
  return value || fields.map((f) => data[f.key]).find(Boolean) || "Untitled";
}

export function recordPrice(fields: ModuleFieldRow[], data: Record<string, string>): string {
  const f = fields.find((x) => /price|fee|cost|amount/i.test(x.key) || /price|fee|cost|amount/i.test(x.label));
  return f ? data[f.key] || "" : "";
}
