import Link from "next/link";
import { notFound } from "next/navigation";
import Logo from "./Logo";
import PublicPageView from "./PublicPageView";
import type { SiteBrand } from "./SiteChrome";
import { getLiveBySlug, getTenantBySlug } from "@/lib/site";
import { getModuleRenderData } from "@/lib/publicSite";
import { submitPublicForm } from "@/app/s/[slug]/actions";
import type { ModuleRenderData } from "./SectionRenderer";

function SiteNotice({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 text-center">
      <Logo />
      <div className="mt-8 max-w-md">
        <p className="label text-brand">Zezha Business Studio</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{text}</p>
        <Link href="/register" className="btn-primary mt-7">
          Create your own site
        </Link>
      </div>
    </div>
  );
}

export default async function LiveSitePage({ slug, pageSlug }: { slug: string; pageSlug?: string }) {
  const tenant = await getTenantBySlug(slug);
  if (!tenant) {
    return (
      <SiteNotice
        title="No site lives at this address yet"
        text="The address you opened does not belong to a published site. Check the spelling, or start a free site of your own."
      />
    );
  }
  if (tenant.status !== "active") {
    return (
      <SiteNotice
        title="This site is taking a short break"
        text={`${tenant.name} is not available right now. Please check back soon.`}
      />
    );
  }
  const live = await getLiveBySlug(slug);
  if (!live) {
    return (
      <SiteNotice
        title={`${tenant.name} is not published yet`}
        text="The owner is still putting the finishing touches on this site. Please check back soon."
      />
    );
  }

  const { snapshot } = live;
  const pages = snapshot.pages;
  const home = pages.find((p) => p.isHome) ?? pages[0];
  const page = pageSlug ? pages.find((p) => p.slug === pageSlug) : home;
  if (!page) notFound();

  const brand: SiteBrand = {
    name: tenant.name,
    slug: tenant.slug,
    tagline: tenant.tagline,
    phone: tenant.phone,
    email: tenant.email,
    address: tenant.address,
  };

  const moduleDataMap: Record<string, ModuleRenderData | null> = {};
  const moduleIds = new Set<string>();
  for (const s of page.sections) {
    if (s.type === "modules") moduleIds.add(String(s.props?.moduleId ?? ""));
  }
  await Promise.all(
    Array.from(moduleIds).map(async (moduleId) => {
      moduleDataMap[moduleId] = await getModuleRenderData(tenant.id, moduleId);
    })
  );

  const submitAction = submitPublicForm.bind(null, tenant.slug);

  return (
    <PublicPageView
      theme={snapshot.theme}
      brand={brand}
      pages={pages.map((p) => ({ title: p.title, slug: p.slug, isHome: p.isHome }))}
      currentSlug={page.slug}
      sections={page.sections}
      linkBase={`/s/${tenant.slug}`}
      getModuleData={(moduleId) => moduleDataMap[moduleId] ?? null}
      submitAction={submitAction}
    />
  );
}
