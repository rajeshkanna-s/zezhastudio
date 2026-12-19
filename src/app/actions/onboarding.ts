"use server";

import { redirect } from "next/navigation";
import { queryOne, withTx } from "@/lib/db";
import { getTenantForUser, requireUser } from "@/lib/auth";
import { createPublication, provisionTenant } from "@/lib/provision";
import { getTemplate } from "@/lib/templates";
import { slugify } from "@/lib/utils";

export interface OnboardingState {
  error?: string;
}

const RESERVED = new Set([
  "www", "builder", "app", "admin", "s", "api", "static", "stock", "icons", "templates",
  "dashboard", "login", "register", "onboarding", "mail", "support", "help", "status",
]);

export async function createSiteAction(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const user = await requireUser();
  if (await getTenantForUser(user.id)) redirect("/dashboard");

  const name = String(formData.get("name") || "").trim();
  const templateId = String(formData.get("template") || "").trim();
  const slug = slugify(String(formData.get("slug") || ""));
  const tagline = String(formData.get("tagline") || "").trim().slice(0, 160);
  const phone = String(formData.get("phone") || "").trim().slice(0, 40);
  const email = String(formData.get("contactEmail") || "").trim().slice(0, 120);
  const address = String(formData.get("address") || "").trim().slice(0, 240);

  if (name.length < 2) return { error: "Please enter your business name (at least 2 characters)." };
  if (name.length > 80) return { error: "Business name is too long — keep it under 80 characters." };

  const tpl = getTemplate(templateId);
  if (!tpl) return { error: "Please choose a template to start from." };

  if (slug.length < 3) return { error: "Your site address needs at least 3 characters (letters, numbers or dashes)." };
  if (slug.length > 48) return { error: "Your site address is too long — keep it under 48 characters." };
  if (RESERVED.has(slug)) return { error: `“${slug}” is reserved. Please pick another address.` };

  const taken = await queryOne<{ id: number }>(`SELECT id FROM tenants WHERE slug = $1`, [slug]);
  if (taken) return { error: `The address “${slug}” is already taken. Try another one.` };

  await withTx(async (tx) => {
    const { tenantId } = await provisionTenant(tx, {
      ownerId: user.id,
      name,
      slug,
      category: tpl.category,
      templateId: tpl.id,
      tagline: tagline || undefined,
      phone,
      email,
      address,
    });
    await createPublication(tx, tenantId, "Initial launch");
  });
  redirect("/dashboard?welcome=1");
}
