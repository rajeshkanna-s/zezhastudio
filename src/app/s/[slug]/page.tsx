import type { Metadata } from "next";
import LiveSitePage from "@/components/LiveSitePage";
import { getLiveBySlug } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const live = await getLiveBySlug(slug);
  if (!live) return { title: { absolute: "Site not found" } };
  return {
    title: { absolute: `${live.tenant.name} — ${live.tenant.tagline || "Home"}` },
    description: live.tenant.tagline || undefined,
  };
}

export default async function PublicHomePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <LiveSitePage slug={slug} />;
}
