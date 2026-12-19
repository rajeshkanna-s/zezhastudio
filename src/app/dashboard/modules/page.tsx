import Link from "next/link";
import { ArrowRight, Database, Layers, Plus } from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { listModules } from "@/lib/modules";
import ModuleBuilder from "@/components/dashboard/ModuleBuilder";

export const metadata = { title: "Modules" };
export const dynamic = "force-dynamic";

export default async function ModulesPage() {
  const { tenant } = await requireTenant();
  const modules = await listModules(tenant.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label">Modules</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Tools your business runs on</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Each module gives you a simple database with its own form, list and search. Create one for bookings,
            inventory, patients, projects — anything your team needs to track.
          </p>
        </div>
        <a href="#new-module" className="btn-primary btn-sm w-fit min-h-10 px-4">
          <Plus size={14} /> New module
        </a>
      </div>

      {modules.length === 0 ? (
        <div className="panel flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun/40 text-ink">
            <Database size={26} />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold">No modules yet</h3>
          <p className="mt-1.5 max-w-md text-sm text-muted">
            Start with a template below, or build your own from scratch. Records can also be shown on your website
            through the “Live data list” section.
          </p>
          <a href="#new-module" className="btn-primary btn-sm mt-5 min-h-10 px-4">
            <Plus size={14} /> Create your first module
          </a>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((m) => (
            <Link
              key={m.id}
              href={`/dashboard/modules/${m.id}`}
              className="panel group flex flex-col p-5 transition hover:border-ink/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-moss text-cream">
                  <Layers size={18} />
                </span>
                <ArrowRight size={16} className="mt-2 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold leading-tight">{m.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted">
                {m.description || `Store and manage ${m.name.toLowerCase()} records.`}
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted">
                <span className="chip bg-paper text-ink-soft">
                  <span className="font-bold tabular-nums text-ink">{m.record_count}</span> {m.record_count === 1 ? "record" : "records"}
                </span>
                <span className="chip bg-paper text-ink-soft">
                  <span className="font-bold tabular-nums text-ink">{m.field_count}</span> {m.field_count === 1 ? "field" : "fields"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <section id="new-module" className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="panel p-5 sm:p-6">
          <p className="label">Create a module</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">Design the fields you want to capture</h3>
          <p className="mt-1.5 text-sm text-muted">
            Add fields like name, date, status or notes. You can change them later without losing records.
          </p>
          <div className="mt-5">
            <ModuleBuilder compact />
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl bg-ink p-5 text-cream sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sun">How modules work</p>
            <ul className="mt-4 space-y-3 text-sm text-cream-muted">
              <li className="flex gap-3"><span className="mt-0.5 font-bold text-sun">01</span> Each module stores records with the fields you define.</li>
              <li className="flex gap-3"><span className="mt-0.5 font-bold text-sun">02</span> Every new record can trigger an automation, like a notification or webhook.</li>
              <li className="flex gap-3"><span className="mt-0.5 font-bold text-sun">03</span> Add a “Live data list” section on a page to show records on your website.</li>
            </ul>
          </div>
          <Link href="/dashboard/workflows" className="panel flex items-center justify-between gap-3 p-4 transition hover:border-ink/30">
            <div>
              <p className="font-semibold">Connect to automations</p>
              <p className="text-xs text-muted">React when a record is created</p>
            </div>
            <ArrowRight size={16} className="text-muted" />
          </Link>
        </div>
      </section>
    </div>
  );
}
