"use server";

import { redirect } from "next/navigation";
import { queryOne } from "@/lib/db";
import { createSession, destroySession, getTenantForUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export interface AuthState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Please enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Your password needs at least 8 characters." };

  const existing = await queryOne<{ id: number }>(`SELECT id FROM users WHERE email = $1`, [email]);
  if (existing) return { error: "An account with this email already exists. Try signing in instead." };

  const created = await queryOne<{ id: number }>(
    `INSERT INTO users (email, name, password_hash, is_admin, created_at)
     VALUES ($1, $2, $3, 0, $4)
     RETURNING id`,
    [email, name, hashPassword(password), new Date().toISOString()]
  );
  await createSession(Number(created!.id));
  const template = String(formData.get("template") || "").trim();
  redirect(template ? `/onboarding?template=${encodeURIComponent(template)}` : "/onboarding");
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!email || !password) return { error: "Enter your email and password." };

  const user = await queryOne<{ id: number; password_hash: string; is_admin: number }>(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "That email and password do not match. Please try again." };
  }
  await createSession(Number(user.id));
  const tenant = await getTenantForUser(Number(user.id));
  if (tenant) redirect("/dashboard");
  if (user.is_admin) redirect("/admin");
  redirect("/onboarding");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
