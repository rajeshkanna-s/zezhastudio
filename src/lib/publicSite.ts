import { firstModuleWithData, getModuleFields, getModuleRow, listRecords } from "./modules";
import { STARTER_MODULES } from "./templates";
import type { ModuleRenderData } from "@/components/SectionRenderer";

export function getModuleRenderData(tenantId: number, moduleIdRaw: string): ModuleRenderData | null {
  const moduleId = Number(moduleIdRaw || "0");
  if (Number.isFinite(moduleId) && moduleId > 0) {
    const module = getModuleRow(tenantId, moduleId);
    if (!module) return null;
    return {
      module,
      fields: getModuleFields(module.id),
      records: listRecords(tenantId, module.id, { limit: 24 }).map((r) => ({ id: r.id, data: r.data })),
    };
  }
  const first = firstModuleWithData(tenantId);
  if (!first) return null;
  return {
    module: first.module,
    fields: first.fields,
    records: first.records.map((r) => ({ id: r.id, data: r.data })),
  };
}

export function starterModuleRenderData(category: string): ModuleRenderData | null {
  const starter = STARTER_MODULES[category];
  if (!starter) return null;
  return {
    module: {
      id: 0,
      tenant_id: 0,
      name: starter.name,
      singular: starter.singular,
      description: starter.description,
      created_at: new Date(0).toISOString(),
    },
    fields: starter.fields.map((f, i) => ({
      id: i + 1,
      module_id: 0,
      key: f.key,
      label: f.label,
      type: f.type,
      required: f.required ? 1 : 0,
      options: null,
      sort: i,
    })),
    records: starter.records.map((r, i) => ({ id: i + 1, data: JSON.stringify(r) })),
  };
}
