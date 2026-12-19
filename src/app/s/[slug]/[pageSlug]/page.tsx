import type { Metadata } from "next";
import LiveSitePage from "@/components/LiveSitePage";
import { getLiveBySlug } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; pageSlug: string }>;
}): Promise<Metadata> {
  const { slug, pageSlug } = await params;
  const live = await getLiveBySlug(slug);
  if (!live) return { title: { absolute: "Site not found" } };
  const page = live.snapshot.pages.find((p) => p.slug === pageSlug);
  return {
    title: { absolute: `${page?.title || pageSlug} — ${live.tenant.name}` },
    description: live.tenant.tagline || undefined,
  };
}

export default async function PublicSubPage({
  params,
}: {
  params: Promise<{ slug: string; pageSlug: string }>;
}) {
  const { slug, pageSlug } = await params;
  return <LiveSitePage slug={slug} pageSlug={pageSlug} />;
}
