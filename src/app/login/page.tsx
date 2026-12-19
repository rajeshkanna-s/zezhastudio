import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import AuthForm from "@/components/AuthForm";
import Logo from "@/components/Logo";
import { getSessionUser, getTenantForUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) {
    const tenant = await getTenantForUser(user.id);
    redirect(tenant ? "/dashboard" : user.is_admin ? "/admin" : "/onboarding");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-moss text-cream lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 dotgrid opacity-[0.18]" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative">
          <Logo dark />
        </div>
        <div className="relative max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sun">Your studio, one login away</p>
          <h2 className="mt-4 font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight">
            Every page, enquiry and booking in one calm place.
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-cream-muted">
            {[
              "Drag-and-drop page editor with instant preview",
              "Forms that land straight in your enquiry inbox",
              "No-code modules for doctors, listings, menus and more",
              "Versioned publishing with one-click rollback",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                  <Check size={12} strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-cream-muted">Zezha Business Studio · Create, design, automate, publish</p>
      </aside>

      <main className="relative flex flex-col px-5 py-8 sm:px-10 sm:py-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link href="/" className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-ink">
            <ArrowLeft size={15} /> Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <AuthForm
            mode="login"
            demo={[
              { label: "Demo owner", email: "demo@zezha.in", password: "demo1234", note: "Saffron Table — owner dashboard" },
              { label: "Hospital owner", email: "ananya@carefirst.in", password: "carefirst1234", note: "CareFirst Hospital — owner dashboard" },
              { label: "Platform admin", email: "admin@zezha.in", password: "admin1234", note: "Super admin dashboard" },
            ]}
          />
        </div>
        <p className="text-center text-xs text-muted">By continuing you agree to use the studio responsibly.</p>
      </main>
    </div>
  );
}
