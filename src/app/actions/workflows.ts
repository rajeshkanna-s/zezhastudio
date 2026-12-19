"use server";

import { revalidatePath } from "next/cache";
import { requireTenant } from "@/lib/auth";
import { createWorkflow, deleteWorkflow, toggleWorkflow } from "@/lib/workflows";

export interface WorkflowState {
  ok?: boolean;
  error?: string;
}

export async function createWorkflowAction(_prev: WorkflowState, formData: FormData): Promise<WorkflowState> {
  try {
    const { tenant } = await requireTenant();
    const name = String(formData.get("name") || "").trim();
    const trigger = String(formData.get("trigger") || "");
    const action = String(formData.get("action") || "");
    const title = String(formData.get("title") || "").trim();
    const body = String(formData.get("body") || "").trim();
    const url = String(formData.get("url") || "").trim();
    await createWorkflow(tenant.id, {
      name,
      trigger_type: trigger,
      action_type: action,
      config: action === "webhook" ? { url } : { title, body },
      enabled: formData.get("enabled") !== "0",
    });
    revalidatePath("/dashboard/workflows");
    return { ok: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not create the workflow." };
  }
}

export async function toggleWorkflowAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const id = Number(formData.get("id"));
  const enabled = String(formData.get("enabled")) === "1";
  if (!Number.isFinite(id)) return;
  await toggleWorkflow(tenant.id, id, enabled);
  revalidatePath("/dashboard/workflows");
}

export async function deleteWorkflowAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await deleteWorkflow(tenant.id, id);
  revalidatePath("/dashboard/workflows");
}
