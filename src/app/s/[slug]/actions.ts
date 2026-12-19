"use server";

import { getLiveBySlug, createEnquiry } from "@/lib/site";
import { runWorkflows } from "@/lib/workflows";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s\-()]{6,}$/;

export async function submitPublicForm(
  slug: string,
  formName: string,
  pageSlug: string | null,
  values: Record<string, string>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const live = await getLiveBySlug(slug);
    if (!live) return { ok: false, error: "This site is not accepting messages right now." };
    const { tenant, snapshot } = live;
    if (tenant.status !== "active") return { ok: false, error: "This site is temporarily unavailable." };

    const entries = Object.entries(values ?? {})
      .slice(0, 30)
      .map(([k, v]) => [String(k).slice(0, 60), String(v ?? "").trim().slice(0, 2000)] as const)
      .filter(([k, v]) => k !== "company" && v.length > 0);

    if (entries.length === 0) return { ok: false, error: "Please fill in the form before sending." };

    const data: Record<string, string> = {};
    for (const [k, v] of entries) data[k] = v;

    const find = (...keys: string[]) => {
      for (const key of keys) {
        const found = entries.find(([k]) => k.toLowerCase() === key);
        if (found) return found[1];
      }
      return null;
    };

    const name =
      find("name", "full_name", "fullname", "your_name") ??
      entries.find(([, v]) => !EMAIL_RE.test(v) && !PHONE_RE.test(v))?.[1] ??
      null;
    const email = find("email", "email_address") ?? entries.find(([, v]) => EMAIL_RE.test(v))?.[1] ?? null;
    const phone = find("phone", "mobile", "contact", "phone_number") ?? entries.find(([, v]) => PHONE_RE.test(v))?.[1] ?? null;
    const message =
      find("message", "notes", "enquiry", "details", "comments") ??
      entries.find(([k]) => /message|notes|details/i.test(k))?.[1] ??
      null;

    const safeFormName = (formName || "Contact form").slice(0, 80);
    await createEnquiry({
      tenantId: tenant.id,
      formName: safeFormName,
      name: name ? name.slice(0, 160) : null,
      email: email ? email.slice(0, 160) : null,
      phone: phone ? phone.slice(0, 60) : null,
      message: message ? message.slice(0, 2000) : null,
      data,
      pageSlug: pageSlug ? pageSlug.slice(0, 80) : null,
    });

    await runWorkflows(tenant.id, "form_submitted", {
      ...data,
      formName: safeFormName,
      name: name ?? "",
      email: email ?? "",
      phone: phone ?? "",
      message: message ?? "",
      pageSlug: pageSlug ?? "",
      siteName: snapshot.pages.length ? tenant.name : tenant.name,
    });

    return { ok: true };
  } catch (err) {
    console.error("submitPublicForm failed", err);
    return { ok: false, error: "Something went wrong while sending your message. Please try again." };
  }
}
