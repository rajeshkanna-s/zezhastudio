"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { createRecordAction, deleteRecordAction, updateRecordAction } from "@/app/actions/modules";
import { formatDateTime } from "@/lib/utils";
import type { ModuleFieldRow } from "@/lib/types";

export interface ClientRecord {
  id: number;
  data: Record<string, string>;
  created_at: string;
  updated_at: string;
}

function splitOptions(raw: string | null): string[] {
  return (raw || "")
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function RecordFields({
  fields,
  values,
  onChange,
  idPrefix,
}: {
  fields: ModuleFieldRow[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  idPrefix: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `${idPrefix}-${f.key}`;
        const value = values[f.key] ?? "";
        if (f.type === "checkbox") {
          return (
            <label key={f.key} htmlFor={id} className="flex min-h-10 items-center gap-2.5 text-sm font-medium sm:col-span-2">
              <input
                id={id}
                type="checkbox"
                checked={value === "Yes"}
                onChange={(e) => onChange(f.key, e.target.checked ? "Yes" : "No")}
                className="h-4 w-4 accent-[var(--color-brand)]"
              />
              {f.label}
              {f.required ? <span className="text-brand">*</span> : null}
            </label>
          );
        }
        const fieldClass = f.type === "textarea" ? "sm:col-span-2" : "";
        return (
          <label key={f.key} htmlFor={id} className={`block ${fieldClass}`}>
            <span className="text-xs font-semibold text-ink-soft">
              {f.label}
              {f.required ? <span className="text-brand"> *</span> : null}
            </span>
            {f.type === "textarea" ? (
              <textarea
                id={id}
                rows={3}
                value={value}
                required={!!f.required}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="input mt-1.5"
              />
            ) : f.type === "select" ? (
              <select
                id={id}
                value={value}
                required={!!f.required}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="input mt-1.5"
              >
                <option value="">Select…</option>
                {splitOptions(f.options).map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                type={["number", "tel", "email", "date"].includes(f.type) ? f.type : "text"}
                value={value}
                required={!!f.required}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="input mt-1.5"
              />
            )}
          </label>
        );
      })}
    </div>
  );
}

export default function RecordTable({
  moduleId,
  moduleName,
  fields,
  records,
}: {
  moduleId: number;
  moduleName: string;
  fields: ModuleFieldRow[];
  records: ClientRecord[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) =>
      Object.values(r.data).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [records, query]);

  const saveNew = () => {
    setError(null);
    startTransition(async () => {
      const res = await createRecordAction(moduleId, draft);
      if (!res.ok) {
        setError(res.error || "Could not save the record.");
        return;
      }
      setDraft({});
      setAdding(false);
      router.refresh();
    });
  };

  const startEdit = (rec: ClientRecord) => {
    setError(null);
    setEditingId(rec.id);
    setEditDraft({ ...rec.data });
  };

  const saveEdit = (recordId: number) => {
    setError(null);
    startTransition(async () => {
      const res = await updateRecordAction(recordId, editDraft);
      if (!res.ok) {
        setError(res.error || "Could not update the record.");
        return;
      }
      setEditingId(null);
      router.refresh();
    });
  };

  const removeRecord = (recordId: number) => {
    if (!window.confirm("Delete this record permanently?")) return;
    setError(null);
    const fd = new FormData();
    fd.set("id", String(recordId));
    fd.set("moduleId", String(moduleId));
    startTransition(async () => {
      await deleteRecordAction(fd);
      router.refresh();
    });
  };

  const columns = fields.slice(0, 5);

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">{moduleName} records</p>
          <p className="text-xs text-muted">
            {records.length} {records.length === 1 ? "record" : "records"} stored
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <label className="sr-only" htmlFor="record-search">Search records</label>
            <input
              id="record-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search records…"
              className="input py-2 pl-8"
            />
          </div>
          <button
            type="button"
            onClick={() => { setAdding((v) => !v); setError(null); }}
            className="btn-primary btn-sm min-h-10 shrink-0"
          >
            {adding ? <X size={13} /> : <Plus size={13} />} {adding ? "Cancel" : "Add record"}
          </button>
        </div>
      </div>

      {adding && (
        <div className="border-b border-line bg-paper px-5 py-4">
          <p className="label">New record</p>
          <div className="mt-3">
            <RecordFields fields={fields} values={draft} onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v }))} idPrefix="new-record" />
          </div>
          {error && adding && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={saveNew} disabled={pending} className="btn-primary btn-sm min-h-10 px-4">
              <Check size={14} /> {pending ? "Saving…" : "Save record"}
            </button>
            <button type="button" onClick={() => { setAdding(false); setError(null); }} className="btn-ghost btn-sm min-h-10">
              Cancel
            </button>
          </div>
        </div>
      )}

      {records.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold">No records yet</p>
          <p className="mt-1.5 max-w-sm text-sm text-muted">
            Add the first record, or show this module on your website so bookings and enquiries are stored here automatically.
          </p>
          {!adding && (
            <button type="button" onClick={() => setAdding(true)} className="btn-primary btn-sm mt-4 min-h-10 px-4">
              <Plus size={14} /> Add first record
            </button>
          )}
        </div>
      ) : visible.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="font-semibold">No records match “{query}”</p>
          <button type="button" onClick={() => setQuery("")} className="btn-outline btn-sm mt-3 min-h-10">
            Clear search
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-[11px] uppercase tracking-wider text-muted">
                {columns.map((f) => (
                  <th key={f.key} className="px-4 py-2.5 font-semibold">{f.label}</th>
                ))}
                <th className="px-4 py-2.5 font-semibold">Added</th>
                <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((rec) => {
                const isEditing = editingId === rec.id;
                if (isEditing) {
                  return (
                    <tr key={rec.id} className="border-b border-line last:border-0">
                      <td colSpan={columns.length + 2} className="bg-paper px-4 py-4">
                        <RecordFields
                          fields={fields}
                          values={editDraft}
                          onChange={(k, v) => setEditDraft((d) => ({ ...d, [k]: v }))}
                          idPrefix={`edit-${rec.id}`}
                        />
                        {error && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
                        <div className="mt-3 flex gap-2">
                          <button type="button" onClick={() => saveEdit(rec.id)} disabled={pending} className="btn-primary btn-sm min-h-10 px-4">
                            <Check size={14} /> {pending ? "Saving…" : "Save changes"}
                          </button>
                          <button type="button" onClick={() => { setEditingId(null); setError(null); }} className="btn-ghost btn-sm min-h-10">
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }
                return (
                  <tr key={rec.id} className="border-b border-line last:border-0 hover:bg-paper/40">
                    {columns.map((f) => (
                      <td key={f.key} className="max-w-[240px] px-4 py-3 align-top">
                        <span className="line-clamp-2 text-ink-soft">{rec.data[f.key] || <span className="text-muted">—</span>}</span>
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted" title={formatDateTime(rec.created_at)}>
                      {formatDateTime(rec.created_at)}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => startEdit(rec)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-cream text-ink/70 transition hover:text-ink" aria-label="Edit record">
                          <Pencil size={14} />
                        </button>
                        <button type="button" onClick={() => removeRecord(rec.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-cream text-red-700 transition hover:bg-red-50" aria-label="Delete record">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
