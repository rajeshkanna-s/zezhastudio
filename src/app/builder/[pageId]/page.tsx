import { notFound } from "next/navigation";
import { requireTenant } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getLivePublicationId, getPage, getPages, getTheme } from "@/lib/site";
import { listModules } from "@/lib/modules";
import { getModuleRenderData } from "@/lib/publicSite";
import { parseJson } from "@/lib/utils";
import PageBuilder from "@/components/builder/PageBuilder";
import type { ModuleRenderData } from "@/components/SectionRenderer";
import type { Section } from "@/lib/types";

export const metadata = { title: "Page editor" };
export const dynamic = "force-dynamic";

export default async function BuilderPage({ params }: { params: Promise<{ pageId: string }> }) {
  const { tenant } = await requireTenant();
  const { pageId } = await params;
  const id = Number(pageId);
  if (!Number.isFinite(id)) notFound();

  const page = getPage(tenant.id, id);
  if (!page) notFound();

  const sections = parseJson<Section[]>(page.sections, []);
  const pages = getPages(tenant.id).map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    isHome: !!p.is_home,
  }));
  const theme = getTheme(tenant);
  const modules = listModules(tenant.id).map((m) => ({ id: m.id, name: m.name }));

  const moduleData: Record<string, ModuleRenderData | null> = {};
  const ids = new Set<string>([""]);
  for (const s of sections) {
    if (s.type === "modules") ids.add(String(s.props?.moduleId ?? ""));
  }
  for (const moduleId of ids) {
    moduleData[moduleId] = getModuleRenderData(tenant.id, moduleId);
  }

  const media = (
    getDb()
      .prepare(`SELECT id, filename FROM media WHERE tenant_id = ? ORDER BY id DESC LIMIT 24`)
      .all(tenant.id) as Array<{ id: number; filename: string }>
  ).map((m) => ({ id: m.id, filename: m.filename, url: `/api/media/${m.id}` }));

  return (
    <PageBuilder
      tenantSlug={tenant.slug}
      brand={{
        name: tenant.name,
        slug: tenant.slug,
        tagline: tenant.tagline,
        phone: tenant.phone,
        email: tenant.email,
        address: tenant.address,
      }}
      page={{ id: page.id, title: page.title, slug: page.slug, isHome: !!page.is_home }}
      pages={pages}
      initialSections={sections}
      initialTheme={theme}
      modules={modules}
      moduleData={moduleData}
      initialMedia={media}
      hasLive={getLivePublicationId(tenant.id) !== null}
    />
  );
}
