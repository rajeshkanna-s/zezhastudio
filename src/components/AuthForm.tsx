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
          <p className="label">Try a demo account</p>
          <div className="mt-3 space-y-2">
            {demo.map((d) => (
              <button
                key={d.email}
                type="button"
                onClick={() => {
                  setEmail(d.email);
                  setPassword(d.password);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5 text-left text-sm transition hover:border-ink/40"
              >
                <span>
                  <span className="block font-semibold">{d.label}</span>
                  <span className="block text-xs text-muted">{d.note}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-brand">Fill in</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Demo credentials are for exploring this build. Use the button to fill the form, then press Sign in.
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
