"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { loginAction, registerAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

export default function AuthForm({
  mode,
  demo,
  next,
}: {
  mode: "login" | "register";
  demo?: Array<{ label: string; email: string; password: string; note: string }>;
  next?: string;
}) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <p className="label">{mode === "login" ? "Welcome back" : "Create your studio"}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-[2.75rem]">
          {mode === "login" ? "Sign in to your studio" : "Start building today"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {mode === "login"
            ? "Pick up where you left off — your pages, enquiries and modules are waiting."
            : "One free account gives you a complete site, an enquiry inbox, custom modules and automations."}
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        {mode === "register" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Full name</span>
            <input className="input" name="name" type="text" autoComplete="name" placeholder="Meera Iyer" required />
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Email address</span>
          <input
            className="input"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@yourbusiness.in"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Password</span>
          <input
            className="input"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {state.error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn-primary w-full py-3">
          {pending ? <Loader2 size={16} className="animate-spin" /> : null}
          {mode === "login" ? "Sign in" : "Create my account"}
          {!pending && <ArrowRight size={16} />}
        </button>
      </form>

      {mode === "login" && demo && demo.length > 0 && (
        <div className="mt-8 rounded-2xl border border-line bg-cream p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="label">Default showcase login details</p>
            <span className="chip bg-brand/10 text-[10px] text-brand">Showcase</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {demo.map((d) => (
              <div
                key={d.email}
                className="rounded-xl border border-line bg-white p-3.5 transition hover:border-ink/35"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="block text-sm font-semibold text-ink">{d.label}</span>
                    <span className="block text-xs text-muted">{d.note}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(d.email);
                      setPassword(d.password);
                    }}
                    className="shrink-0 rounded-full border border-brand/30 bg-brand/5 px-3 py-1 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
                  >
                    Fill in
                  </button>
                </div>
                <dl className="mt-2.5 grid gap-1.5 rounded-lg border border-line/70 bg-paper/60 px-3 py-2 text-xs sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Email</dt>
                    <dd className="select-all truncate font-mono font-medium text-ink">{d.email}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Password</dt>
                    <dd className="select-all truncate font-mono font-medium text-ink">{d.password}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Showcase credentials are shown here for quick testing. Click <span className="font-semibold text-ink">Fill in</span> (or copy them above), then press <span className="font-semibold text-ink">Sign in</span>.
          </p>
        </div>
      )}

      <p className="mt-8 text-sm text-muted">
        {mode === "login" ? (
          <>
            New to Zezha?{" "}
            <Link href="/register" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
