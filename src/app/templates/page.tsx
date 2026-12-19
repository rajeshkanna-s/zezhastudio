import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Logo from "@/components/Logo";
import TemplatePoster from "@/components/TemplatePoster";
import { TEMPLATES } from "@/lib/templates";
import { CATEGORIES } from "@/lib/types";

export const metadata: Metadata = { title: "Templates" };

const PAGE_SIZE = 24;

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { category, page } = await searchParams;
  const active = CATEGORIES.find((c) => c.id === category);
  const list = active ? TEMPLATES.filter((t) => t.category === active.id) : TEMPLATES;
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const requested = Number.parseInt(page ?? "1", 10);
  const current = Number.isFinite(requested) ? Math.min(totalPages, Math.max(1, requested)) : 1;
  const shown = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const pageHref = (n: number) => {
    const params = new URLSearchParams();
    if (active) params.set("category", active.id);
    if (n > 1) params.set("page", String(n));
    const qs = params.toString();
    return qs ? `/templates?${qs}` : "/templates";
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-ghost btn-sm">
              <ArrowLeft size={15} /> Home
            </Link>
            <Link href="/login" className="btn-ghost btn-sm hidden sm:inline-flex">Sign in</Link>
            <Link href="/register" className="btn-primary btn-sm">
              Start free <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-72 studio-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="label text-brand">Template gallery</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[1.02] tracking-tight">
            Start from a site that already looks the part.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            {TEMPLATES.length} complete templates across {CATEGORIES.length} business types. Every one comes with four pages, its own theme, and a starter data module — all fully editable once you pick it.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/templates"
              className={`chip border px-3.5 py-2 text-xs transition ${!active ? "border-ink bg-ink text-cream" : "border-line bg-cream text-ink/80 hover:border-ink/40"}`}
            >
              All templates <span aria-hidden="true" className={!active ? "text-cream" : "text-ink/80"}>· {TEMPLATES.length}</span>
            </Link>
            {CATEGORIES.map((c) => {
              const selected = active?.id === c.id;
              return (
                <Link
                  key={c.id}
                  href={`/templates?category=${c.id}`}
                  className={`chip border px-3.5 py-2 text-xs transition ${selected ? "border-ink bg-ink text-cream" : "border-line bg-cream text-ink/80 hover:border-ink/40"}`}
                >
                  {c.label} <span aria-hidden="true" className={selected ? "text-cream" : "text-ink/80"}>· {TEMPLATES.filter((t) => t.category === c.id).length}</span>
                </Link>
              );
            })}
          </div>

          <p className="mt-6 text-sm text-muted" aria-live="polite">
            Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, list.length)} of {list.length}
            {active ? ` ${active.label} templates` : " templates"}.
          </p>

          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((t) => (
              <TemplatePoster key={t.id} id={t.id} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Template pages">
              {current > 1 ? (
                <Link href={pageHref(current - 1)} className="btn-ghost btn-sm" rel="prev">
                  <ArrowLeft size={14} /> Previous
                </Link>
              ) : (
                <span className="btn-ghost btn-sm pointer-events-none opacity-40" aria-disabled="true">
                  <ArrowLeft size={14} /> Previous
                </span>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === totalPages || Math.abs(n - current) <= 2)
                .map((n, i, arr) => (
                  <span key={n} className="flex items-center gap-2">
                    {i > 0 && n - arr[i - 1] > 1 && <span className="px-1 text-sm text-muted">…</span>}
                    <Link
                      href={pageHref(n)}
                      aria-current={n === current ? "page" : undefined}
                      className={`chip border px-3.5 py-2 text-xs transition ${n === current ? "border-ink bg-ink text-cream" : "border-line bg-cream text-ink/80 hover:border-ink/40"}`}
                    >
                      {n}
                    </Link>
                  </span>
                ))}
              {current < totalPages ? (
                <Link href={pageHref(current + 1)} className="btn-ghost btn-sm" rel="next">
                  Next <ArrowRight size={14} />
                </Link>
              ) : (
                <span className="btn-ghost btn-sm pointer-events-none opacity-40" aria-disabled="true">
                  Next <ArrowRight size={14} />
                </span>
              )}
            </nav>
          )}
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:px-8">
          <Logo />
          <p>Every template is a starting point — colours, fonts, copy and sections are all yours to change.</p>
        </div>
      </footer>
    </div>
  );
}
