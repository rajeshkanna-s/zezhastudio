"use server";

import { revalidatePath } from "next/cache";
import { requireTenant } from "@/lib/auth";
import {
  createModule,
  createRecord,
  deleteModule,
  deleteRecord,
  getModuleFields,
  getModuleRow,
  recordTitle,
  updateModule,
  updateRecord,
  type FieldInput,
} from "@/lib/modules";
import { runWorkflows } from "@/lib/workflows";

export interface ModuleActionState {
  ok?: boolean;
  error?: string;
  id?: number;
}

export async function saveModuleAction(input: {
  id?: number;
  name: string;
  singular?: string;
  description?: string;
  fields: FieldInput[];
}): Promise<ModuleActionState> {
  try {
    const { tenant } = await requireTenant();
    const fields = Array.isArray(input.fields) ? input.fields : [];
    const payload = {
      name: String(input.name || ""),
      singular: String(input.singular || ""),
      description: String(input.description || ""),
      fields,
    };
    let id: number;
    if (input.id) {
      const existing = await getModuleRow(tenant.id, Number(input.id));
      if (!existing) return { ok: false, error: "Module not found." };
      await updateModule(tenant.id, existing.id, payload);
      id = existing.id;
    } else {
      id = await createModule(tenant.id, payload);
    }
    revalidatePath("/dashboard/modules");
    revalidatePath(`/dashboard/modules/${id}`);
    return { ok: true, id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not save the module." };
  }
}

export async function deleteModuleAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await deleteModule(tenant.id, id);
  revalidatePath("/dashboard/modules");
}

export async function createRecordAction(
  moduleId: number,
  data: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { tenant } = await requireTenant();
    const mod = await getModuleRow(tenant.id, Number(moduleId));
    if (!mod) return { ok: false, error: "Module not found." };
    const recordId = await createRecord(tenant.id, mod.id, data || {});
    revalidatePath(`/dashboard/modules/${mod.id}`);
    revalidatePath("/dashboard/modules");
    const fields = await getModuleFields(mod.id);
    const clean: Record<string, string> = {};
    for (const f of fields) clean[f.key] = data?.[f.key] == null ? "" : String(data[f.key]);
    try {
      await runWorkflows(tenant.id, "record_created", {
        ...clean,
        name: recordTitle(fields, clean),
        module: mod.name,
        recordId,
      });
    } catch (err) {
      console.error("record workflow", err);
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not save the record." };
  }
}

export async function updateRecordAction(
  recordId: number,
  data: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { tenant } = await requireTenant();
    await updateRecord(tenant.id, Number(recordId), data || {});
    revalidatePath("/dashboard/modules");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not update the record." };
  }
}

export async function deleteRecordAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const id = Number(formData.get("id"));
  const moduleId = Number(formData.get("moduleId"));
  if (!Number.isFinite(id)) return;
  await deleteRecord(tenant.id, id);
  revalidatePath("/dashboard/modules");
  if (Number.isFinite(moduleId)) revalidatePath(`/dashboard/modules/${moduleId}`);
}
