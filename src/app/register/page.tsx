import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Sparkles, Zap, Palette } from "lucide-react";
import AuthForm from "@/components/AuthForm";
import Logo from "@/components/Logo";
import { getSessionUser, getTenantForUser } from "@/lib/auth";
import { TEMPLATES } from "@/lib/templates";
import { CATEGORIES } from "@/lib/types";

export const metadata: Metadata = { title: "Create your account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    const tenant = await getTenantForUser(user.id);
    redirect(tenant ? "/dashboard" : "/onboarding");
  }
  const { template } = await searchParams;

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-ink text-cream lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 studio-grid opacity-[0.12] invert" />
        <div className="absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
        <div className="relative">
          <Logo dark />
        </div>
        <div className="relative max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sun">Free during early access</p>
          <h2 className="mt-4 font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight">
            A complete business website in about ten minutes.
          </h2>
          <div className="mt-8 space-y-4">
            {[
              { icon: Palette, title: "Pick a polished template", text: `Choose from ${TEMPLATES.length} designer templates across ${CATEGORIES.length} business types.` },
              { icon: Zap, title: "Make it yours", text: "Drag sections, edit copy, change colours and fonts — no code needed." },
              { icon: Sparkles, title: "Publish to your address", text: "Your own page, version history, forms and an enquiry inbox from day one." },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream/10 text-sun">
                  <f.icon size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{f.title}</p>
                  <p className="text-sm text-cream">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-cream">No card required · Published sites stay yours</p>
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
          <AuthForm mode="register" next={template} />
        </div>
        <p className="text-center text-xs text-muted">You can change your site name, template and address later.</p>
      </main>
    </div>
  );
}
