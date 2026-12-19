import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import OnboardingWizard from "@/components/OnboardingWizard";
import { logoutAction } from "@/app/actions/auth";
import { getTenantForUser, requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Set up your site" };

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const user = await requireUser();
  if (await getTenantForUser(user.id)) redirect("/dashboard");
  const { template } = await searchParams;

  return (
    <div className="min-h-screen">
      <header className="border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-muted sm:inline">Signed in as <span className="font-semibold text-ink">{user.name}</span></span>
            <form action={logoutAction}>
              <button type="submit" className="btn-ghost btn-sm">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <OnboardingWizard initialTemplate={template} />
    </div>
  );
}
