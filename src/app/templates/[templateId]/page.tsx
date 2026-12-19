import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PublicPageView from "@/components/PublicPageView";
import TemplatePreviewFrame from "@/components/TemplatePreviewFrame";
import { getTemplate, STARTER_MODULES } from "@/lib/templates";
import { starterModuleRenderData } from "@/lib/publicSite";
import { previewBrandFor } from "@/lib/previewBrand";
import { DESIGN_STYLES } from "@/lib/types";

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
  searchParams: Promise<{ page?: string; embed?: string }>;
}) {
  const { templateId } = await params;
  const { page: pageSlug, embed } = await searchParams;
  const tpl = getTemplate(templateId);
  if (!tpl) notFound();

  const home = tpl.pages.find((p) => p.isHome) ?? tpl.pages[0];
  const page = (pageSlug && tpl.pages.find((p) => p.slug === pageSlug)) || home;
  const starter = STARTER_MODULES[tpl.category];
  const swatches = [tpl.theme.primary, tpl.theme.accent, tpl.theme.ink, tpl.theme.surface];
  const brand = previewBrandFor(tpl);
  const styleLabel = DESIGN_STYLES[brand.designStyle].label;

  const pageView = (
    <PublicPageView
      theme={tpl.theme}
      brand={brand}
      pages={tpl.pages.map((p) => ({ title: p.title, slug: p.slug, isHome: p.isHome }))}
      currentSlug={page.slug}
      sections={page.sections}
      linkBase="#"
      interactive={false}
      getModuleData={() => starterModuleRenderData(tpl.category)}
    />
  );

  if (embed === "1") return pageView;

  return (
    <TemplatePreviewFrame
      tplId={tpl.id}
      name={tpl.name}
      categoryLabel={tpl.categoryLabel}
      styleLabel={styleLabel}
      swatches={swatches}
      pageCount={tpl.pages.length}
      starterName={starter?.name}
      pages={tpl.pages.map((p) => ({ title: p.title, slug: p.slug }))}
      currentSlug={page.slug}
    >
      {pageView}
    </TemplatePreviewFrame>
  );
}
