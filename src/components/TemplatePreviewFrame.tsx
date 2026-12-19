"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Monitor, Smartphone, Tablet } from "lucide-react";

type Viewport = "desktop" | "tablet" | "phone";

export default function TemplatePreviewFrame({
  tplId,
  name,
  categoryLabel,
  styleLabel,
  swatches,
  pageCount,
  starterName,
  pages,
  currentSlug,
  children,
}: {
  tplId: string;
  name: string;
  categoryLabel: string;
  styleLabel: string;
  swatches: string[];
  pageCount: number;
  starterName?: string;
  pages: Array<{ title: string; slug: string }>;
  currentSlug: string;
  children: ReactNode;
}) {
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const embedSrc = `/templates/${tplId}?page=${encodeURIComponent(currentSlug)}&embed=1`;

  return (
    <div className="min-h-screen bg-paper">
      <div className="sticky top-0 z-50 border-b border-cream/10 bg-ink text-cream shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-2.5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cream transition hover:text-sun">
              <ArrowLeft size={14} /> Templates
            </Link>
            <span className="hidden h-4 w-px bg-cream/20 sm:block" />
            <div className="flex flex-wrap items-baseline gap-2">
              <p className="font-display text-base font-semibold leading-none">{name}</p>
              <span className="chip bg-cream/10 py-0.5 text-[10px] uppercase tracking-wider text-cream">{categoryLabel}</span>
              <span className="chip border border-sun/35 bg-sun/10 py-0.5 text-[10px] uppercase tracking-wider text-sun">{styleLabel}</span>
            </div>
            <div className="hidden items-center gap-1 sm:flex" role="img" aria-label="Template colours">
              {swatches.map((c, i) => (
                <span key={i} className="h-3 w-3 rounded-full border border-cream/30" style={{ background: c }} />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center rounded-full border border-cream/15 bg-cream/5 p-0.5 md:flex" role="group" aria-label="Preview screen size">
              {([
                { id: "desktop", label: "Desktop", Icon: Monitor },
                { id: "tablet", label: "Tablet", Icon: Tablet },
                { id: "phone", label: "Mobile", Icon: Smartphone },
              ] as const).map(({ id, label, Icon }) => {
                const active = viewport === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewport(id)}
                    aria-label={`${label} preview`}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      active ? "bg-cream text-ink" : "text-cream/75 hover:text-cream"
                    }`}
                  >
                    <Icon size={13} />
                    <span className="hidden xl:inline">{label}</span>
                  </button>
                );
              })}
            </div>
            <span className="hidden items-center gap-1 text-[11px] text-cream/80 2xl:inline-flex">
              <Check size={12} className="text-sun" /> {pageCount} pages{starterName ? ` · ${starterName}` : ""}
            </span>
            <Link href={`/register?template=${tplId}`} className="btn-primary btn-sm">
              Use this template <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto border-t border-cream/10 px-5 py-1.5 sm:px-8">
          {pages.map((p) => {
            const selected = p.slug === currentSlug;
            return (
              <Link
                key={p.slug}
                href={`/templates/${tplId}?page=${p.slug}`}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  selected ? "bg-cream text-ink" : "text-cream/80 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {p.title}
              </Link>
            );
          })}
        </div>
      </div>

      {viewport === "desktop" ? (
        children
      ) : (
        <div className="flex justify-center px-4 py-6">
          <div
            className={
              viewport === "tablet"
                ? "w-full max-w-[768px] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
                : "w-full max-w-[390px] overflow-hidden rounded-[2.25rem] border-[6px] border-ink bg-white shadow-2xl"
            }
          >
            <iframe
              key={`${tplId}-${currentSlug}-${viewport}`}
              src={embedSrc}
              title={`${name} ${viewport} preview`}
              className="block w-full border-0"
              style={{ height: viewport === "tablet" ? "min(820px, calc(100vh - 132px))" : "min(780px, calc(100vh - 132px))" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
