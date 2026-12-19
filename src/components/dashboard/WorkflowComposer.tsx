"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bell, Check, Webhook, Zap } from "lucide-react";
import { createWorkflowAction, type WorkflowState } from "@/app/actions/workflows";
import { TRIGGERS, ACTIONS } from "@/lib/workflowOptions";

const INITIAL: WorkflowState = {};

const TRIGGER_HINTS: Record<string, string> = {
  form_submitted: "Use {formName}, {name}, {email}, {phone}, {message} or {pageSlug} in your message.",
  record_created: "Use {name}, {module} or any field key from the module in your message.",
};

export default function WorkflowComposer() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(createWorkflowAction, INITIAL);
  const [trigger, setTrigger] = useState<string>(TRIGGERS[0].value);
  const [actionType, setActionType] = useState<string>(ACTIONS[0].value);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (state.ok) {
      setName("");
      setTitle("");
      setBody("");
      setUrl("");
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form ref={formRef} action={action} className="panel p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sun/50 text-ink">
          <Zap size={17} />
        </span>
        <div>
          <p className="font-semibold">New automation</p>
          <p className="text-xs text-muted">When something happens, do this automatically.</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="label">Workflow name</span>
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={80}
            placeholder="e.g. Alert the team about every booking"
            className="input mt-1.5"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="block">
            <span className="label">When</span>
            <select
              name="trigger"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className="input mt-1.5"
            >
              {TRIGGERS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </label>
          <span className="hidden h-10 items-center justify-center text-muted sm:flex" aria-hidden="true">
            <ArrowRight size={16} />
          </span>
          <label className="block">
            <span className="label">Then</span>
            <select
              name="action"
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              className="input mt-1.5"
            >
              {ACTIONS.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </label>
        </div>

        {actionType === "notify" ? (
          <div className="space-y-3 rounded-xl border border-line bg-paper p-3.5">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <Bell size={13} className="text-brand" /> Team notification
            </p>
            <label className="block">
              <span className="label">Notification title</span>
              <input
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={120}
                placeholder="New {formName} from {name}"
                className="input mt-1.5"
              />
            </label>
            <label className="block">
              <span className="label">Message body</span>
              <textarea
                name="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={2}
                maxLength={400}
                placeholder="{name} · {phone} — {message}"
                className="input mt-1.5"
              />
            </label>
            <p className="text-xs text-muted">{TRIGGER_HINTS[trigger]}</p>
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-line bg-paper p-3.5">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <Webhook size={13} className="text-brand" /> Webhook request
            </p>
            <label className="block">
              <span className="label">Endpoint URL</span>
              <input
                name="url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                placeholder="https://hooks.example.com/incoming"
                className="input mt-1.5"
              />
            </label>
            <p className="text-xs text-muted">
              We send a JSON POST with the form or record fields whenever the trigger fires.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="btn-primary btn-sm min-h-10 px-4">
            {pending ? "Creating…" : "Create automation"}
          </button>
          {state.error && <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>}
          {state.ok && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <Check size={14} /> Automation created
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
