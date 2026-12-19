"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, RefreshCw, Save, TriangleAlert } from "lucide-react";
import { updateSiteSettingsAction, type SettingsState } from "@/app/actions/site";

export default function SettingsForm({
  initial,
}: {
  initial: {
    name: string;
    slug: string;
    tagline: string;
    phone: string;
    email: string;
    address: string;
  };
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<SettingsState, FormData>(updateSiteSettingsAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form ref={formRef} action={formAction} className="panel space-y-5 p-5 sm:p-6">
      {state?.ok && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 size={16} /> Saved. Your site details are up to date.
        </div>
      )}
      {state?.error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          <TriangleAlert size={16} /> {state.error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="label">Business name</span>
          <input name="name" defaultValue={initial.name} required minLength={2} maxLength={80} className="input mt-1.5" />
        </label>

        <label className="block sm:col-span-2">
          <span className="label">Tagline</span>
          <input name="tagline" defaultValue={initial.tagline} maxLength={160} className="input mt-1.5" placeholder="A short line that describes your business" />
          <span className="mt-1 block text-xs text-muted">Shown in the hero and footer of your site.</span>
        </label>

        <label className="block sm:col-span-2">
          <span className="label">Site address</span>
          <div className="mt-1.5 flex items-stretch overflow-hidden rounded-xl border border-line bg-cream focus-within:border-ink/40">
            <span className="flex items-center border-r border-line bg-paper px-3 text-sm text-muted">/s/</span>
            <input
              name="slug"
              defaultValue={initial.slug}
              required
              minLength={3}
              maxLength={48}
              className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
              aria-label="Site address slug"
            />
          </div>
          <span className="mt-1 block text-xs text-muted">Lowercase letters, numbers and dashes only. Changing it updates your live link.</span>
        </label>

        <label className="block">
          <span className="label">Phone</span>
          <input name="phone" defaultValue={initial.phone} maxLength={40} className="input mt-1.5" placeholder="+91 98765 43210" />
        </label>

        <label className="block">
          <span className="label">Contact email</span>
          <input name="contactEmail" type="email" defaultValue={initial.email} maxLength={120} className="input mt-1.5" placeholder="hello@yourbusiness.com" />
        </label>

        <label className="block sm:col-span-2">
          <span className="label">Address</span>
          <input name="address" defaultValue={initial.address} maxLength={240} className="input mt-1.5" placeholder="Street, city, state" />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <a href={`/s/${initial.slug}`} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
          View live site <ExternalLink size={13} />
        </a>
        <button type="submit" disabled={pending} className="btn-primary btn-sm px-4 py-2.5 disabled:opacity-60">
          {pending ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
