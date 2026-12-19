import { requireTenant } from "@/lib/auth";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { countUnreadNotifications, getEnquiryCounts, getLivePublicationId, getPages } from "@/lib/site";
import { listModules } from "@/lib/modules";
import { queryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, tenant } = await requireTenant();
  const [counts, unread, pages, modules, liveId] = await Promise.all([
    getEnquiryCounts(tenant.id),
    countUnreadNotifications(tenant.id),
    getPages(tenant.id),
    listModules(tenant.id),
    getLivePublicationId(tenant.id),
  ]);
  const live = liveId
    ? await queryOne<{ version: number }>(`SELECT version FROM publications WHERE id = $1`, [liveId])
    : null;

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, isAdmin: !!user.is_admin }}
      tenant={{ name: tenant.name, slug: tenant.slug }}
      counts={{ enquiriesNew: counts.new, unread, pages: pages.length, modules: modules.length }}
      liveVersion={live ? Number(live.version) : null}
    >
      {children}
    </DashboardShell>
  );
}
