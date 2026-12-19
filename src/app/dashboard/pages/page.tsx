import Link from "next/link";
import { ArrowRight, ExternalLink, FilePlus2, Home, MousePointerClick, Pencil, Plus, Trash2 } from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { getPages } from "@/lib/site";
import { addPageAction, deletePageAction, makeHomeAction } from "@/app/actions/site";
import ConfirmActionButton from "@/components/ConfirmActionButton";
import { parseJson, timeAgo } from "@/lib/utils";
import type { Section } from "@/lib/types";

export const metadata = { title: "Pages" };
export const dynamic = "force-dynamic";

export default async function PagesPage() {
  const { tenant } = await requireTenant();
  const pages = await getPages(tenant.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label">Website</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Pages</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Add pages, pick which one is your homepage, then open any page in the visual editor.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {pages.length === 0 && (
            <div className="panel p-8 text-center">
              <p className="font-display text-xl font-semibold">No pages yet</p>
              <p className="mt-1 text-sm text-muted">Add your first page using the form on the right.</p>
            </div>
          )}
          {pages.map((page) => {
            const sections = parseJson<Section[]>(page.sections, []);
            const visible = sections.filter((s) => !s.hidden).length;
            const liveHref = page.is_home ? `/s/${tenant.slug}` : `/s/${tenant.slug}/${page.slug}`;
            return (
              <div key={page.id} className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-semibold tracking-tight">{page.title}</h3>
                    {!!page.is_home && (
                      <span className="chip bg-brand/10 text-brand">
                        <Home size={11} /> Homepage
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">
                    {liveHref} · {visible} visible section{visible === 1 ? "" : "s"} · edited {timeAgo(page.updated_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/builder/${page.id}`} className="btn-ink btn-sm">
                    <Pencil size={13} /> Edit
                  </Link>
                  <a href={liveHref} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                    <ExternalLink size={13} /> View
                  </a>
                  {!page.is_home && (
                    <>
                      <form action={makeHomeAction}>
                        <input type="hidden" name="pageId" value={page.id} />
                        <button type="submit" className="btn-ghost btn-sm" title="Make this the homepage">
                          <Home size={13} /> Make home
                        </button>
                      </form>
                      <ConfirmActionButton
                        action={deletePageAction}
                        fields={{ pageId: page.id }}
                        confirm={`Delete the “${page.title}” page? This cannot be undone.`}
                        label={<><Trash2 size={13} /> Delete</>}
                        className="btn-ghost btn-sm text-red-700 hover:bg-red-50"
                      />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-5">
          <form action={addPageAction} className="panel space-y-4 p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <FilePlus2 size={17} />
              </span>
              <div>
                <p className="font-semibold">Add a page</p>
                <p className="text-xs text-muted">Starts blank — add sections in the editor.</p>
              </div>
            </div>
            <label className="block">
              <span className="label">Page title</span>
              <input name="title" required maxLength={60} placeholder="e.g. Offers" className="input mt-1.5" />
            </label>
            <label className="block">
              <span className="label">URL slug (optional)</span>
              <input name="slug" maxLength={48} placeholder="offers" className="input mt-1.5" />
              <span className="mt-1 block text-xs text-muted">Leave empty to generate it from the title.</span>
            </label>
            <button type="submit" className="btn-primary btn-sm w-full justify-center px-4 py-2.5">
              <Plus size={14} /> Add page
            </button>
          </form>

          <div className="panel bg-ink p-5 text-cream">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream/10 text-sun">
              <MousePointerClick size={17} />
            </span>
            <p className="mt-3 font-display text-lg font-semibold">Changes stay in draft</p>
            <p className="mt-1 text-sm text-cream/70">
              Editing a page or theme never changes your live site until you press Publish.
            </p>
            <Link href="/dashboard/publish" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-sun">
              Go to publish <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
