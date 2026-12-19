import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Database, Trash2 } from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { getModuleDetail } from "@/lib/modules";
import { deleteModuleAction } from "@/app/actions/modules";
import { formatDateTime, parseJson } from "@/lib/utils";
import ModuleBuilder from "@/components/dashboard/ModuleBuilder";
import RecordTable, { type ClientRecord } from "@/components/dashboard/RecordTable";
import ConfirmActionButton from "@/components/ConfirmActionButton";

export const metadata = { title: "Module" };
export const dynamic = "force-dynamic";

export default async function ModuleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { tenant } = await requireTenant();
  const { id } = await params;
  const moduleId = Number(id);
  if (!Number.isFinite(moduleId)) notFound();

  const detail = await getModuleDetail(tenant.id, moduleId);
  if (!detail) notFound();

  const { module: mod, fields, records } = detail;
  const clientRecords: ClientRecord[] = records.map((r) => ({
    id: r.id,
    data: parseJson<Record<string, string>>(r.data, {}),
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/modules" className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-ink">
          <ArrowLeft size={14} /> All modules
        </Link>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-moss text-cream">
            <Database size={22} />
          </span>
          <div>
            <p className="label">{mod.singular || "Module"}</p>
            <h2 className="mt-0.5 font-display text-3xl font-semibold tracking-tight">{mod.name}</h2>
            <p className="mt-1.5 max-w-2xl text-sm text-muted">
              {mod.description || `Manage ${mod.name.toLowerCase()} records. Created ${formatDateTime(mod.created_at)}.`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ModuleBuilder
            module={{
              id: mod.id,
              name: mod.name,
              singular: mod.singular,
              description: mod.description,
              fields,
            }}
          />
          <ConfirmActionButton
            action={deleteModuleAction}
            fields={{ id: mod.id }}
            confirm={`Delete the module “${mod.name}” and all ${records.length} of its records? This cannot be undone.`}
            label={<><Trash2 size={13} /> Delete module</>}
            className="btn-danger btn-sm min-h-10"
          />
        </div>
      </div>

      <RecordTable moduleId={mod.id} moduleName={mod.name} fields={fields} records={clientRecords} />
    </div>
  );
}
