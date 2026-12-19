import { requireTenant } from "@/lib/auth";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { countUnreadNotifications, getEnquiryCounts, getLivePublicationId, getPages } from "@/lib/site";
import { listModules } from "@/lib/modules";
import { getDb } from "@/lib/db";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, tenant } = await requireTenant();
  const counts = getEnquiryCounts(tenant.id);
  const unread = countUnreadNotifications(tenant.id);
  const pages = getPages(tenant.id);
  const modules = listModules(tenant.id);
  const liveId = getLivePublicationId(tenant.id);
  const live = liveId
    ? (getDb().prepare(`SELECT version FROM publications WHERE id = ?`).get(liveId) as { version: number } | undefined)
    : undefined;

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, isAdmin: !!user.is_admin }}
      tenant={{ name: tenant.name, slug: tenant.slug }}
      counts={{ enquiriesNew: counts.new, unread, pages: pages.length, modules: modules.length }}
      liveVersion={live?.version ?? null}
    >
      {children}
    </DashboardShell>
  );
}
