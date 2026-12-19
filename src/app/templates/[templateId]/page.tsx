import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import PublicPageView from "@/components/PublicPageView";
import { getTemplate, STARTER_MODULES } from "@/lib/templates";
import { starterModuleRenderData } from "@/lib/publicSite";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ templateId: string }>;
}): Promise<Metadata> {
  const { templateId } = await params;
  const tpl = getTemplate(templateId);
  if (!tpl) return { title: "Template not found" };
  return { title: tpl.name, description: tpl.description };
}

export default async function TemplatePreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ templateId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { templateId } = await params;
  const { page: pageSlug } = await searchParams;
  const tpl = getTemplate(templateId);
  if (!tpl) notFound();

  const home = tpl.pages.find((p) => p.isHome) ?? tpl.pages[0];
  const page = (pageSlug && tpl.pages.find((p) => p.slug === pageSlug)) || home;
  const starter = STARTER_MODULES[tpl.category];
  const swatches = [tpl.theme.primary, tpl.theme.accent, tpl.theme.ink, tpl.theme.surface];

  return (
    <div className="min-h-screen">
      <div className="border-b border-ink/10 bg-ink text-cream">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cream/75 transition hover:text-cream">
              <ArrowLeft size={15} /> Templates
            </Link>
            <span className="hidden h-5 w-px bg-cream/20 sm:block" />
            <div className="flex items-baseline gap-2.5">
              <p className="font-display text-lg font-semibold">{tpl.name}</p>
              <span className="chip bg-cream/10 text-[10px] uppercase tracking-wider text-cream/75">{tpl.categoryLabel}</span>
            </div>
            <div className="flex items-center gap-1.5" aria-label="Template colours">
              {swatches.map((c, i) => (
                <span key={i} className="h-4 w-4 rounded-full border border-cream/25" style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 hidden items-center gap-1.5 text-xs text-cream/75 xl:inline-flex">
              <Check size={13} className="text-sun" /> {tpl.pages.length} pages · {starter?.name || "No"} starter module
            </span>
            <Link href={`/register?template=${tpl.id}`} className="btn-primary btn-sm">
              Use this template <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-2 sm:px-8">
          {tpl.pages.map((p) => {
            const selected = p.slug === page.slug;
            return (
              <Link
                key={p.slug}
                href={`/templates/${tpl.id}?page=${p.slug}`}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selected ? "bg-cream text-ink" : "text-cream/80 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {p.title}
              </Link>
            );
          })}
        </div>
      </div>

      <PublicPageView
        theme={tpl.theme}
        brand={{ name: tpl.name, slug: "preview", tagline: tpl.tagline, phone: null, email: null, address: null }}
        pages={tpl.pages.map((p) => ({ title: p.title, slug: p.slug, isHome: p.isHome }))}
        currentSlug={page.slug}
        sections={page.sections}
        linkBase="#"
        interactive={false}
        getModuleData={() => starterModuleRenderData(tpl.category)}
      />
    </div>
  );
}
