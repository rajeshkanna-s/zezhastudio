import { notFound } from "next/navigation";
import { requireTenant } from "@/lib/auth";
import { query } from "@/lib/db";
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

  const page = await getPage(tenant.id, id);
  if (!page) notFound();

  const sections = parseJson<Section[]>(page.sections, []);
  const [pageRows, moduleRows, mediaRes, liveId] = await Promise.all([
    getPages(tenant.id),
    listModules(tenant.id),
    query<{ id: number; filename: string }>(
      `SELECT id, filename FROM media WHERE tenant_id = $1 ORDER BY id DESC LIMIT 24`,
      [tenant.id]
    ),
    getLivePublicationId(tenant.id),
  ]);

  const pages = pageRows.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    isHome: !!p.is_home,
  }));
  const theme = getTheme(tenant);
  const modules = moduleRows.map((m) => ({ id: m.id, name: m.name }));

  const moduleData: Record<string, ModuleRenderData | null> = {};
  const ids = new Set<string>([""]);
  for (const s of sections) {
    if (s.type === "modules") ids.add(String(s.props?.moduleId ?? ""));
  }
  await Promise.all(
    Array.from(ids).map(async (moduleId) => {
      moduleData[moduleId] = await getModuleRenderData(tenant.id, moduleId);
    })
  );

  const media = mediaRes.rows.map((m) => ({ id: Number(m.id), filename: m.filename, url: `/api/media/${Number(m.id)}` }));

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
      hasLive={liveId !== null}
    />
  );
}
