"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from "lucide-react";
import { saveModuleAction } from "@/app/actions/modules";
import { MODULE_FIELD_TYPES } from "@/lib/utils";
import type { ModuleFieldRow } from "@/lib/types";

interface DraftField {
  label: string;
  type: ModuleFieldRow["type"];
  required: boolean;
  options: string;
  key?: string;
}

const DEFAULT_FIELD: DraftField = { label: "", type: "text", required: false, options: "" };

export default function ModuleBuilder({
  module: existing,
  compact = false,
}: {
  module?: {
    id: number;
    name: string;
    singular: string | null;
    description: string | null;
    fields: ModuleFieldRow[];
  };
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(!existing);
  const [name, setName] = useState(existing?.name ?? "");
  const [singular, setSingular] = useState(existing?.singular ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [fields, setFields] = useState<DraftField[]>(
    existing && existing.fields.length > 0
      ? existing.fields.map((f) => ({
          label: f.label,
          type: f.type,
          required: !!f.required,
          options: f.options ?? "",
          key: f.key,
        }))
      : [{ ...DEFAULT_FIELD, label: "Title", required: true }, { ...DEFAULT_FIELD }]
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const updateField = (index: number, patch: Partial<DraftField>) => {
    setSaved(false);
    setFields((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };

  const moveField = (index: number, dir: -1 | 1) => {
    setFields((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const submit = () => {
    setError(null);
    setSaved(false);
    if (name.trim().length < 2) {
      setError("Give the module a name of at least 2 characters.");
      return;
    }
    const cleaned = fields.filter((f) => f.label.trim());
    if (cleaned.length === 0) {
      setError("Add at least one field so each record has something to store.");
      return;
    }
    startTransition(async () => {
      const res = await saveModuleAction({
        id: existing?.id,
        name,
        singular,
        description,
        fields: cleaned.map((f) => ({
          key: f.key,
          label: f.label,
          type: f.type,
          required: f.required,
          options: f.type === "select" ? f.options : null,
        })),
      });
      if (!res.ok) {
        setError(res.error || "Could not save the module.");
        return;
      }
      setSaved(true);
      if (!existing && res.id) {
        router.push(`/dashboard/modules/${res.id}`);
      } else {
        router.refresh();
      }
    });
  };

  if (existing && !open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-outline btn-sm min-h-10">
        <Plus size={13} /> Edit module fields
      </button>
    );
  }

  return (
    <div className={compact ? "space-y-4" : "panel space-y-4 p-5"}>
      {existing && (
        <div className="flex items-center justify-between gap-2">
          <p className="label">Edit module</p>
          <button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-muted hover:text-ink">
            Close
          </button>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Module name</span>
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); setSaved(false); }}
            placeholder="e.g. Vehicle Service Bookings"
            maxLength={80}
            className="input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="label">Singular label (optional)</span>
          <input
            value={singular}
            onChange={(e) => { setSingular(e.target.value); setSaved(false); }}
            placeholder="e.g. Booking"
            maxLength={60}
            className="input mt-1.5"
          />
        </label>
      </div>
      <label className="block">
        <span className="label">What is this module for?</span>
        <textarea
          value={description}
          onChange={(e) => { setDescription(e.target.value); setSaved(false); }}
          rows={2}
          maxLength={240}
          placeholder="A sentence your team will see on the module page."
          className="input mt-1.5"
        />
      </label>

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="label">Fields</span>
          <button
            type="button"
            onClick={() => { setFields((prev) => [...prev, { ...DEFAULT_FIELD }]); setSaved(false); }}
            className="btn-ghost btn-sm min-h-9"
          >
            <Plus size={13} /> Add field
          </button>
        </div>
        <div className="mt-2 space-y-2.5">
          {fields.map((f, i) => (
            <div key={i} className="rounded-xl border border-line bg-paper p-3">
              <div className="grid gap-2 sm:grid-cols-[1.4fr_1fr_auto]">
                <label className="block">
                  <span className="sr-only">Field label</span>
                  <input
                    value={f.label}
                    onChange={(e) => updateField(i, { label: e.target.value })}
                    placeholder={`Field ${i + 1} label`}
                    maxLength={60}
                    className="input"
                  />
                </label>
                <label className="block">
                  <span className="sr-only">Field type</span>
                  <select
                    value={f.type}
                    onChange={(e) => updateField(i, { type: e.target.value as ModuleFieldRow["type"] })}
                    className="input"
                  >
                    {MODULE_FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </label>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveField(i, -1)} disabled={i === 0} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-cream text-ink/70 transition hover:text-ink disabled:opacity-30" aria-label="Move field up">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" onClick={() => moveField(i, 1)} disabled={i === fields.length - 1} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-cream text-ink/70 transition hover:text-ink disabled:opacity-30" aria-label="Move field down">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" onClick={() => { setFields((prev) => prev.filter((_, idx) => idx !== i)); setSaved(false); }} disabled={fields.length <= 1} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-cream text-red-700 transition hover:bg-red-50 disabled:opacity-30" aria-label="Remove field">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <label className="inline-flex min-h-9 items-center gap-2 text-xs font-medium text-ink-soft">
                  <input
                    type="checkbox"
                    checked={f.required}
                    onChange={(e) => updateField(i, { required: e.target.checked })}
                    className="h-4 w-4 accent-[var(--color-brand)]"
                  />
                  Required
                </label>
                {f.type === "select" && (
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">Dropdown options</span>
                    <input
                      value={f.options}
                      onChange={(e) => updateField(i, { options: e.target.value })}
                      placeholder="Options separated by commas, e.g. Open, In progress, Done"
                      className="input py-1.5 text-xs"
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
      {saved && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          <Check size={15} /> Saved.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={submit} disabled={pending} className="btn-primary btn-sm min-h-10 px-4">
          {pending ? "Saving…" : existing ? "Save changes" : "Create module"}
        </button>
      </div>
    </div>
  );
}
