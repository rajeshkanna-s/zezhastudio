import { LogOut } from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import SettingsForm from "@/components/dashboard/SettingsForm";
import { getTemplate } from "@/lib/templates";
import { initials } from "@/lib/utils";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { user, tenant } = await requireTenant();
  const template = getTemplate(tenant.template_id);

  return (
    <div className="space-y-6">
      <div>
        <p className="label">Settings</p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Business details</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          These details appear across your website — in the navigation, footer, contact section and enquiry emails.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <SettingsForm
          initial={{
            name: tenant.name,
            slug: tenant.slug,
            tagline: tenant.tagline || "",
            phone: tenant.phone || "",
            email: tenant.email || "",
            address: tenant.address || "",
          }}
        />

        <div className="space-y-5">
          <div className="panel p-5">
            <p className="label">Template</p>
            <p className="mt-2 font-display text-xl font-semibold">{template?.name || tenant.template_id}</p>
            <p className="mt-1 text-sm text-muted">
              {template?.categoryLabel || tenant.category} · started from the {template?.name || "selected"} template.
            </p>
            <a href={`/templates/${tenant.template_id}`} className="btn-outline btn-sm mt-4">
              Preview template
            </a>
          </div>

          <div className="panel p-5">
            <p className="label">Account</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>
            <form action={logoutAction} className="mt-4">
              <button type="submit" className="btn-outline btn-sm w-full justify-center">
                <LogOut size={14} /> Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
