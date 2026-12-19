"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, Copy, Eye, EyeOff, ImagePlus, Layers,
  Monitor, Palette, Plus, Rocket, Save, Smartphone, Tablet, Trash2, TriangleAlert, Upload, X,
} from "lucide-react";
import SectionRenderer, { type ModuleRenderData } from "@/components/SectionRenderer";
import { SiteFooter, SiteNav, type SiteBrand } from "@/components/SiteChrome";
import { publishAction, savePageAction, saveThemeAction, uploadMediaAction } from "@/app/actions/editor";
import { updatePageMetaAction } from "@/app/actions/site";
import {
  FORM_FIELD_TYPES, SECTION_DEFS, SECTION_ORDER, createSection, newSectionId,
  type FieldDef, type ItemField,
} from "@/lib/sections";
import { themeStyle } from "@/lib/theme";
import { FONTS, RADII, type FontKey, type RadiusKey, type Section, type SectionType, type Theme } from "@/lib/types";

interface MediaItem {
  id: number;
  filename: string;
  url: string;
}

interface BuilderPage {
  id: number;
  title: string;
  slug: string;
  isHome: boolean;
}

const GROUPS = ["Content", "Media", "Social proof", "Forms & data"] as const;

const THEME_FIELDS: Array<{ key: keyof Theme; label: string }> = [
  { key: "primary", label: "Primary" },
  { key: "accent", label: "Accent" },
  { key: "background", label: "Background" },
  { key: "surface", label: "Cards & surface" },
  { key: "ink", label: "Text" },
  { key: "muted", label: "Muted text" },
];

function splitFormFieldKey(label: string, existing: string[]): string {
  const base = label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 28) || "field";
  let key = base;
  let n = 2;
  while (existing.includes(key)) {
    key = `${base}_${n++}`;
  }
  return key;
}

export default function PageBuilder({
  tenantSlug,
  brand,
  page: initialPage,
  pages: initialPages,
  initialSections,
  initialTheme,
  modules,
  moduleData,
  initialMedia,
  hasLive,
}: {
  tenantSlug: string;
  brand: SiteBrand;
  page: BuilderPage;
  pages: BuilderPage[];
  initialSections: Section[];
  initialTheme: Theme;
  modules: Array<{ id: number; name: string }>;
  moduleData: Record<string, ModuleRenderData | null>;
  initialMedia: MediaItem[];
  hasLive: boolean;
}) {
  const router = useRouter();
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [selectedId, setSelectedId] = useState<string | null>(initialSections[0]?.id ?? null);
  const [rightTab, setRightTab] = useState<"content" | "theme">("content");
  const [mobilePane, setMobilePane] = useState<"sections" | "preview" | "design">("preview");
  const [device, setDevice] = useState<"desktop" | "tablet" | "phone">("desktop");
  const [dirty, setDirty] = useState(false);
  const [themeDirty, setThemeDirty] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>(initialMedia);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [metaTitle, setMetaTitle] = useState(initialPage.title);
  const [metaSlug, setMetaSlug] = useState(initialPage.slug);
  const [metaSaved, setMetaSaved] = useState(initialPage.slug);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [pages, setPages] = useState(initialPages);

  const [pending, startTransition] = useTransition();

  const selected = useMemo(
    () => sections.find((s) => s.id === selectedId) ?? null,
    [sections, selectedId]
  );

  const notify = (kind: "ok" | "error", text: string) => {
    setStatus({ kind, text });
    window.setTimeout(() => setStatus((cur) => (cur && cur.text === text ? null : cur)), 4000);
  };

  const patchSections = (updater: (prev: Section[]) => Section[]) => {
    setSections(updater);
    setDirty(true);
    setStatus(null);
  };

  const patchSelectedProps = (patch: Record<string, unknown>) => {
    if (!selectedId) return;
    patchSections((prev) =>
      prev.map((s) => (s.id === selectedId ? { ...s, props: { ...s.props, ...patch } } : s))
    );
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    patchSections((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const duplicateSection = (index: number) => {
    const copy: Section = { ...sections[index], id: newSectionId(), props: JSON.parse(JSON.stringify(sections[index].props)) };
    patchSections((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
    setSelectedId(copy.id);
  };

  const removeSection = (id: string) => {
    if (!window.confirm("Remove this section from the page?")) return;
    patchSections((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const toggleHidden = (id: string) => {
    patchSections((prev) => prev.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s)));
  };

  const addSection = (type: SectionType) => {
    const sec = createSection(type);
    patchSections((prev) => [...prev, sec]);
    setSelectedId(sec.id);
    setRightTab("content");
    setMobilePane("design");
  };

  const saveDraft = async (): Promise<boolean> => {
    setStatus(null);
    const pageRes = await savePageAction(initialPage.id, sections);
    if (!pageRes.ok) {
      notify("error", pageRes.error || "Could not save the page.");
      return false;
    }
    if (themeDirty) {
      const themeRes = await saveThemeAction(theme);
      if (!themeRes.ok) {
        notify("error", themeRes.error || "Could not save the theme.");
        return false;
      }
      setThemeDirty(false);
    }
    setDirty(false);
    return true;
  };

  const handleSave = () => {
    startTransition(async () => {
      const ok = await saveDraft();
      if (ok) {
        notify("ok", "Draft saved.");
        router.refresh();
      }
    });
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatus(null);
    try {
      const ok = await saveDraft();
      if (!ok) return;
      const res = await publishAction("");
      if (!res.ok) {
        notify("error", res.error || "Could not publish.");
        return;
      }
      notify("ok", `Published version ${res.version}. Your live site is updated.`);
      router.refresh();
    } finally {
      setPublishing(false);
    }
  };

  const saveMeta = () => {
    setMetaError(null);
    startTransition(async () => {
      const res = await updatePageMetaAction(initialPage.id, metaTitle, metaSlug);
      if (!res.ok) {
        setMetaError(res.error || "Could not update page details.");
        return;
      }
      const nextSlug = res.slug || metaSlug;
      setMetaSlug(nextSlug);
      setMetaSaved(nextSlug);
      setPages((prev) => prev.map((p) => (p.id === initialPage.id ? { ...p, title: metaTitle, slug: nextSlug } : p)));
      notify("ok", "Page details updated.");
      router.refresh();
    });
  };

  const uploadImage = async (file: File, onDone: (url: string) => void) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await uploadMediaAction(fd);
      if (!res.ok || !res.url) {
        notify("error", res.error || "Upload failed.");
        return;
      }
      setMedia((prev) => [{ id: Date.now(), filename: file.name, url: res.url! }, ...prev]);
      onDone(res.url);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const liveHref = initialPage.isHome ? `/s/${tenantSlug}` : `/s/${tenantSlug}/${metaSaved}`;
  const previewPages = pages.map((p) => ({ title: p.title, slug: p.slug, isHome: p.isHome }));
  const visibleCount = sections.filter((s) => !s.hidden).length;

  const deviceWidth = device === "phone" ? 390 : device === "tablet" ? 768 : null;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-cream">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard/pages"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream text-ink transition hover:border-ink/40"
              aria-label="Back to pages"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold leading-tight">{metaTitle || initialPage.title}</p>
              <p className="truncate text-[11px] font-medium text-ink-soft">
                {tenantSlug}.zezha.in/{initialPage.isHome && !metaSlug ? "" : metaSlug}
                {dirty || themeDirty ? " · Unsaved changes" : " · All changes saved"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center rounded-full border border-line bg-cream p-1 sm:flex" role="group" aria-label="Preview width">
              {([
                { key: "desktop", icon: Monitor, label: "Desktop" },
                { key: "tablet", icon: Tablet, label: "Tablet" },
                { key: "phone", icon: Smartphone, label: "Phone" },
              ] as const).map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDevice(key)}
                  aria-pressed={device === key}
                  aria-label={label}
                  title={label}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                    device === key ? "bg-ink text-cream" : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
            {hasLive && (
              <a href={liveHref} target="_blank" rel="noreferrer" className="btn-outline btn-sm min-h-10">
                <Eye size={14} /> <span className="hidden sm:inline">View live</span>
              </a>
            )}
            <button type="button" onClick={handleSave} disabled={pending || publishing} className="btn-outline btn-sm min-h-10">
              <Save size={14} /> <span className="hidden sm:inline">{pending ? "Saving…" : "Save draft"}</span>
            </button>
            <button type="button" onClick={handlePublish} disabled={pending || publishing} className="btn-primary btn-sm min-h-10">
              <Rocket size={14} /> <span className="hidden sm:inline">{publishing ? "Publishing…" : "Publish"}</span>
            </button>
          </div>
        </div>

        {status && (
          <div
            role="status"
            className={`flex items-center gap-2 border-t px-4 py-2 text-xs font-semibold sm:px-6 ${
              status.kind === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {status.kind === "ok" ? <Check size={14} /> : <TriangleAlert size={14} />}
            {status.text}
          </div>
        )}

        <div className="flex gap-1.5 border-t border-line px-4 py-2 lg:hidden">
          {([
            { key: "sections", label: "Sections" },
            { key: "preview", label: "Preview" },
            { key: "design", label: "Edit section" },
          ] as const).map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setMobilePane(p.key)}
              className={`min-h-9 flex-1 rounded-full px-3 text-xs font-semibold transition ${
                mobilePane === p.key ? "bg-ink text-cream" : "bg-cream text-muted"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_330px]">
        {/* Left: sections + add */}
        <aside aria-label="Page sections" className={`${mobilePane === "sections" ? "block" : "hidden"} space-y-5 border-line p-4 lg:block lg:border-r`}>
          <div>
            <div className="flex items-center justify-between">
              <p className="label">Sections ({sections.length})</p>
              <span className="text-[11px] text-muted">{visibleCount} visible</span>
            </div>
            <div className="mt-2.5 space-y-2">
              {sections.length === 0 && (
                <p className="rounded-xl border border-dashed border-line bg-cream px-3 py-4 text-xs text-muted">
                  This page is empty. Add a section below to get started.
                </p>
              )}
              {sections.map((s, i) => {
                const def = SECTION_DEFS[s.type];
                const active = selectedId === s.id;
                return (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-2 transition ${
                      active ? "border-brand bg-brand/5" : "border-line bg-cream hover:border-ink/25"
                    } ${s.hidden ? "opacity-60" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => { setSelectedId(s.id); setRightTab("content"); setMobilePane("design"); }}
                      className="flex w-full items-center justify-between gap-2 px-1 py-1 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{def.label}</span>
                        <span className="block truncate text-[11px] text-muted">
                          {String(s.props?.title || s.props?.eyebrow || def.description).slice(0, 40)}
                        </span>
                      </span>
                      {s.hidden && <EyeOff size={13} className="shrink-0 text-muted" />}
                    </button>
                    <div className="mt-1.5 flex items-center gap-1">
                      <button type="button" onClick={() => moveSection(i, -1)} disabled={i === 0} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink disabled:opacity-30" aria-label="Move section up">
                        <ArrowUp size={13} />
                      </button>
                      <button type="button" onClick={() => moveSection(i, 1)} disabled={i === sections.length - 1} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink disabled:opacity-30" aria-label="Move section down">
                        <ArrowDown size={13} />
                      </button>
                      <button type="button" onClick={() => duplicateSection(i)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink" aria-label="Duplicate section">
                        <Copy size={13} />
                      </button>
                      <button type="button" onClick={() => toggleHidden(s.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink" aria-label={s.hidden ? "Show section" : "Hide section"}>
                        {s.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                      </button>
                      <button type="button" onClick={() => removeSection(s.id)} className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-700 transition hover:bg-red-50" aria-label="Remove section">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="label">Add a section</p>
            <div className="mt-2.5 space-y-3">
              {GROUPS.map((group) => {
                const types = SECTION_ORDER.filter((t) => SECTION_DEFS[t].group === group);
                if (types.length === 0) return null;
                return (
                  <div key={group}>
                    <p className="text-[11px] font-semibold text-muted">{group}</p>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {types.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => addSection(t)}
                          className="flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-cream px-2.5 py-1.5 text-left text-xs font-semibold transition hover:border-ink/30 hover:bg-white"
                          title={SECTION_DEFS[t].description}
                        >
                          <Plus size={12} className="shrink-0 text-brand" />
                          <span className="truncate">{SECTION_DEFS[t].label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-cream p-3.5">
            <p className="label">Page details</p>
            <label className="mt-2 block">
              <span className="text-[11px] font-semibold text-ink-soft">Title</span>
              <input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} maxLength={60} className="input mt-1 py-2 text-xs" />
            </label>
            <label className="mt-2 block">
              <span className="text-[11px] font-semibold text-ink-soft">URL slug</span>
              <input value={metaSlug} onChange={(e) => setMetaSlug(e.target.value)} maxLength={48} className="input mt-1 py-2 text-xs" />
            </label>
            {metaError && <p role="alert" className="mt-2 text-xs text-red-700">{metaError}</p>}
            <button
              type="button"
              onClick={saveMeta}
              disabled={pending || (metaTitle === initialPage.title && metaSlug === metaSaved)}
              className="btn-outline btn-sm mt-3 min-h-9 w-full"
            >
              Update page
            </button>
          </div>
        </aside>

        {/* Center: preview */}
        <main className={`${mobilePane === "preview" ? "block" : "hidden"} min-w-0 bg-studio-grid p-3 sm:p-5 lg:block`}>
          <div className="mx-auto w-full transition-[max-width] duration-300" style={{ maxWidth: deviceWidth ?? "100%" }}>
            <div className="overflow-hidden rounded-2xl border border-ink/15 bg-cream shadow-sm" style={{ ...themeStyle(theme), background: "var(--s-bg)" }}>
              <div className="pointer-events-none select-none">
                <SiteNav
                  brand={brand}
                  pages={previewPages}
                  currentSlug={metaSaved}
                  linkBase={`/s/${tenantSlug}`}
                  interactive={false}
                />
              </div>
              {visibleCount === 0 ? (
                <div className="flex flex-col items-center px-6 py-24 text-center" style={{ background: "var(--s-bg)", color: "var(--s-ink)" }}>
                  <Layers size={28} style={{ color: "var(--s-muted)" }} />
                  <p className="mt-3 text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>
                    Nothing on this page yet
                  </p>
                  <p className="mt-1 max-w-xs text-sm" style={{ color: "var(--s-muted)" }}>
                    Add a section from the left to start designing.
                  </p>
                </div>
              ) : (
                sections.map((s, i) => {
                  const active = selectedId === s.id;
                  const modData = s.type === "modules" ? moduleData[String(s.props?.moduleId ?? "")] ?? null : null;
                  return (
                    <div
                      key={s.id}
                      className={`relative cursor-pointer transition ${s.hidden ? "opacity-40" : ""}`}
                      onClick={() => { setSelectedId(s.id); setRightTab("content"); setMobilePane("design"); }}
                    >
                      <div className="pointer-events-none select-none">
                        <SectionRenderer
                          section={s}
                          theme={theme}
                          ctx={{
                            mode: "canvas",
                            linkBase: `#`,
                            tenant: brand,
                            moduleData: modData,
                            pageSlug: metaSaved,
                          }}
                        />
                      </div>
                      <div
                        className={`pointer-events-none absolute inset-0 transition ${
                          active ? "ring-2 ring-inset ring-[var(--color-brand)]" : "hover:ring-2 hover:ring-inset hover:ring-ink/20"
                        }`}
                      />
                      <span
                        className={`pointer-events-none absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          active ? "bg-brand text-white" : "bg-ink/80 text-cream opacity-0"
                        }`}
                      >
                        {SECTION_DEFS[s.type].label}{s.hidden ? " · Hidden" : ""}
                      </span>
                    </div>
                  );
                })
              )}
              <div className="pointer-events-none select-none">
                <SiteFooter brand={brand} pages={previewPages} linkBase={`/s/${tenantSlug}`} interactive={false} />
              </div>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted">
              Click any section in the preview to edit it.
            </p>
          </div>
        </main>

        {/* Right: inspector */}
        <aside aria-label="Section settings" className={`${mobilePane === "design" ? "block" : "hidden"} border-line p-4 lg:block lg:border-l lg:overflow-y-auto`}>
          <div className="flex items-center gap-1 rounded-full border border-line bg-cream p-1">
            <button
              type="button"
              onClick={() => setRightTab("content")}
              className={`min-h-9 flex-1 rounded-full px-3 text-xs font-semibold transition ${
                rightTab === "content" ? "bg-ink text-cream" : "text-muted hover:text-ink"
              }`}
            >
              Section content
            </button>
            <button
              type="button"
              onClick={() => setRightTab("theme")}
              className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                rightTab === "theme" ? "bg-ink text-cream" : "text-muted hover:text-ink"
              }`}
            >
              <Palette size={13} /> Theme
            </button>
          </div>

          {rightTab === "content" ? (
            selected ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-semibold leading-tight">{SECTION_DEFS[selected.type].label}</p>
                    <p className="text-xs text-muted">{SECTION_DEFS[selected.type].description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink"
                    aria-label="Close inspector"
                  >
                    <X size={14} />
                  </button>
                </div>

                <InspectorFields
                  section={selected}
                  modules={modules}
                  media={media}
                  uploading={uploading}
                  fileRef={fileRef}
                  onChange={patchSelectedProps}
                  onUpload={(file) => uploadImage(file, () => undefined)}
                  onUploadFor={(file, cb) => uploadImage(file, cb)}
                />
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-line bg-cream px-4 py-8 text-center">
                <Layers size={22} className="mx-auto text-muted" />
                <p className="mt-2 font-semibold">Pick a section</p>
                <p className="mt-1 text-xs text-muted">
                  Click a block in the preview or the section list to edit its text, photos and settings.
                </p>
              </div>
            )
          ) : (
            <ThemeEditor
              theme={theme}
              onChange={(next) => { setTheme(next); setThemeDirty(true); setStatus(null); }}
            />
          )}
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inspector field controls                                             */
/* ------------------------------------------------------------------ */

function FieldLabel({ field }: { field: { label: string; help?: string } }) {
  return (
    <span className="block">
      <span className="text-xs font-semibold text-ink-soft">{field.label}</span>
      {field.help && <span className="mt-0.5 block text-[11px] text-muted">{field.help}</span>}
    </span>
  );
}

function InspectorFields({
  section,
  modules,
  media,
  uploading,
  fileRef,
  onChange,
  onUpload,
  onUploadFor,
}: {
  section: Section;
  modules: Array<{ id: number; name: string }>;
  media: MediaItem[];
  uploading: boolean;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onChange: (patch: Record<string, unknown>) => void;
  onUpload: (file: File) => void;
  onUploadFor: (file: File, onDone: (url: string) => void) => void;
}) {
  const def = SECTION_DEFS[section.type];
  const props = section.props ?? {};

  return (
    <div className="space-y-4">
      {def.fields.map((field) => (
        <InspectorField
          key={field.key}
          field={field}
          value={props[field.key]}
          modules={modules}
          media={media}
          uploading={uploading}
          fileRef={fileRef}
          onChange={(v) => onChange({ [field.key]: v })}
          onUploadFor={onUploadFor}
        />
      ))}
      <button
        type="button"
        onClick={() => {
          const sec = createSection(section.type);
          onChange(sec.props);
        }}
        className="btn-outline btn-sm min-h-9 w-full"
      >
        Reset section to defaults
      </button>
    </div>
  );
}

function ImagePicker({
  value,
  onChange,
  media,
  uploading,
  fileRef,
  onUploadFor,
}: {
  value: string;
  onChange: (url: string) => void;
  media: MediaItem[];
  uploading: boolean;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onUploadFor: (file: File, onDone: (url: string) => void) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/stock/photo.jpg"
          className="input py-2 text-xs"
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="btn-outline btn-sm min-h-10 shrink-0 px-3"
          aria-expanded={open}
          aria-label="Choose photo from media library"
          title="Choose photo from media library"
        >
          <ImagePlus size={13} />
        </button>
      </div>
      {value && (
        <div className="overflow-hidden rounded-lg border border-line bg-paper">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Selected image preview" className="h-24 w-full object-cover" />
        </div>
      )}
      {open && (
        <div className="space-y-3 rounded-xl border border-line bg-paper p-3">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setBusy(true);
                  onUploadFor(f, (url) => {
                    onChange(url);
                    setBusy(false);
                    setOpen(false);
                  });
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || busy}
              className="btn-ink btn-sm min-h-10 w-full"
            >
              <Upload size={13} /> {uploading || busy ? "Uploading…" : "Upload a photo"}
            </button>
            <p className="mt-1 text-[11px] text-muted">JPG, PNG, WebP, GIF or AVIF up to 4 MB.</p>
          </div>
          {media.length > 0 && (
            <div>
              <p className="label">Your uploads</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {media.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { onChange(m.url); setOpen(false); }}
                    className="overflow-hidden rounded-lg border border-line transition hover:border-brand"
                    title={m.filename}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.filename} className="h-16 w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
          {media.length === 0 && (
            <p className="text-[11px] text-muted">
              Uploaded photos appear here so you can reuse them across sections.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function InspectorField({
  field,
  value,
  modules,
  media,
  uploading,
  fileRef,
  onChange,
  onUploadFor,
}: {
  field: FieldDef;
  value: unknown;
  modules: Array<{ id: number; name: string }>;
  media: MediaItem[];
  uploading: boolean;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onChange: (value: unknown) => void;
  onUploadFor: (file: File, onDone: (url: string) => void) => void;
}) {
  const id = `field-${field.key}`;
  if (field.type === "text" || field.type === "url") {
    return (
      <label htmlFor={id} className="block">
        <FieldLabel field={field} />
        <input
          id={id}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="input mt-1.5"
        />
      </label>
    );
  }
  if (field.type === "textarea") {
    return (
      <label htmlFor={id} className="block">
        <FieldLabel field={field} />
        <textarea
          id={id}
          rows={3}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="input mt-1.5"
        />
      </label>
    );
  }
  if (field.type === "select") {
    return (
      <label htmlFor={id} className="block">
        <FieldLabel field={field} />
        <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className="input mt-1.5">
          {(field.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </label>
    );
  }
  if (field.type === "toggle") {
    return (
      <label htmlFor={id} className="flex min-h-10 items-center gap-2.5">
        <input
          id={id}
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 accent-[var(--color-brand)]"
        />
        <FieldLabel field={field} />
      </label>
    );
  }
  if (field.type === "image") {
    return (
      <div>
        <FieldLabel field={field} />
        <div className="mt-1.5">
          <ImagePicker
            value={String(value ?? "")}
            onChange={onChange}
            media={media}
            uploading={uploading}
            fileRef={fileRef}
            onUploadFor={onUploadFor}
          />
        </div>
      </div>
    );
  }
  if (field.type === "module") {
    return (
      <label htmlFor={id} className="block">
        <FieldLabel field={field} />
        <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className="input mt-1.5">
          <option value="">Newest module with data</option>
          {modules.map((m) => (
            <option key={m.id} value={String(m.id)}>{m.name}</option>
          ))}
        </select>
        {modules.length === 0 && (
          <span className="mt-1 block text-[11px] text-muted">
            No modules yet. <Link href="/dashboard/modules" className="font-semibold text-brand underline">Create one</Link> to show records here.
          </span>
        )}
      </label>
    );
  }
  if (field.type === "formfields") {
    const items = Array.isArray(value) ? (value as Array<{ key: string; label: string; type: string; required?: boolean }>) : [];
    const update = (next: typeof items) => onChange(next);
    return (
      <div>
        <FieldLabel field={field} />
        <div className="mt-2 space-y-2">
          {items.map((item, i) => (
            <div key={i} className="rounded-xl border border-line bg-paper p-2.5">
              <div className="flex items-center gap-1.5">
                <input
                  value={item.label ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[i] = { ...next[i], label: e.target.value };
                    update(next);
                  }}
                  placeholder="Label"
                  className="input py-1.5 text-xs"
                  aria-label="Field label"
                />
                <button
                  type="button"
                  onClick={() => update(items.filter((_, idx) => idx !== i))}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                  aria-label="Remove form field"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <select
                  value={item.type ?? "text"}
                  onChange={(e) => {
                    const next = [...items];
                    next[i] = { ...next[i], type: e.target.value };
                    update(next);
                  }}
                  className="input py-1.5 text-xs"
                  aria-label="Field type"
                >
                  {FORM_FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                <label className="inline-flex min-h-9 items-center gap-1.5 text-[11px] font-medium">
                  <input
                    type="checkbox"
                    checked={!!item.required}
                    onChange={(e) => {
                      const next = [...items];
                      next[i] = { ...next[i], required: e.target.checked };
                      update(next);
                    }}
                    className="h-3.5 w-3.5 accent-[var(--color-brand)]"
                  />
                  Required
                </label>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const label = "New field";
              const key = splitFormFieldKey(label, items.map((it) => it.key));
              update([...items, { key, label, type: "text", required: false }]);
            }}
            className="btn-outline btn-sm min-h-9 w-full"
          >
            <Plus size={13} /> Add form field
          </button>
        </div>
      </div>
    );
  }
  if (field.type === "repeater") {
    const items = Array.isArray(value) ? (value as Array<Record<string, any>>) : [];
    const itemFields: ItemField[] = field.itemFields ?? [];
    const update = (next: Array<Record<string, any>>) => onChange(next);
    const updateItem = (i: number, patch: Record<string, any>) => {
      const next = [...items];
      next[i] = { ...next[i], ...patch };
      update(next);
    };
    return (
      <div>
        <div className="flex items-center justify-between">
          <FieldLabel field={field} />
          <button
            type="button"
            onClick={() => {
              const blank: Record<string, any> = {};
              for (const it of itemFields) blank[it.key] = it.type === "toggle" ? false : "";
              update([...items, blank]);
            }}
            className="inline-flex min-h-9 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-brand hover:bg-brand/5"
          >
            <Plus size={12} /> Add {field.itemLabel?.toLowerCase() ?? "item"}
          </button>
        </div>
        <div className="mt-2 space-y-2.5">
          {items.map((item, i) => (
            <RepeaterItem
              key={i}
              index={i}
              total={items.length}
              item={item}
              itemFields={itemFields}
              itemLabel={field.itemLabel ?? "Item"}
              media={media}
              uploading={uploading}
              fileRef={fileRef}
              onUploadFor={onUploadFor}
              onPatch={(patch) => updateItem(i, patch)}
              onMove={(dir) => {
                const target = i + dir;
                if (target < 0 || target >= items.length) return;
                const next = [...items];
                [next[i], next[target]] = [next[target], next[i]];
                update(next);
              }}
              onRemove={() => update(items.filter((_, idx) => idx !== i))}
            />
          ))}
          {items.length === 0 && (
            <p className="rounded-xl border border-dashed border-line bg-paper px-3 py-3 text-xs text-muted">
              No {field.itemLabel?.toLowerCase() ?? "items"} yet. Use “Add” above.
            </p>
          )}
        </div>
      </div>
    );
  }
  return null;
}

function RepeaterItem({
  index,
  total,
  item,
  itemFields,
  itemLabel,
  media,
  uploading,
  fileRef,
  onUploadFor,
  onPatch,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  item: Record<string, any>;
  itemFields: ItemField[];
  itemLabel: string;
  media: MediaItem[];
  uploading: boolean;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onUploadFor: (file: File, onDone: (url: string) => void) => void;
  onPatch: (patch: Record<string, any>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(index === 0 || total <= 2);
  const summary = String(item.title || item.name || item.q || item.label || item.quote || `${itemLabel} ${index + 1}`).slice(0, 42);
  return (
    <div className="rounded-xl border border-line bg-paper">
      <div className="flex items-center gap-1 px-2 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-1.5 px-1 text-left"
          aria-expanded={open}
        >
          <ChevronDown size={13} className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} />
          <span className="truncate text-xs font-semibold">{summary || `${itemLabel} ${index + 1}`}</span>
        </button>
        <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink disabled:opacity-30" aria-label={`Move ${itemLabel} up`}>
          <ArrowUp size={12} />
        </button>
        <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink disabled:opacity-30" aria-label={`Move ${itemLabel} down`}>
          <ArrowDown size={12} />
        </button>
        <button type="button" onClick={onRemove} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" aria-label={`Remove ${itemLabel}`}>
          <Trash2 size={12} />
        </button>
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-line bg-cream px-2.5 py-3">
          {itemFields.map((f) => {
            const fid = `rep-${f.key}-${index}`;
            const v = item[f.key];
            if (f.type === "textarea") {
              return (
                <label key={f.key} htmlFor={fid} className="block">
                  <span className="text-[11px] font-semibold text-ink-soft">{f.label}</span>
                  <textarea id={fid} rows={2} value={String(v ?? "")} onChange={(e) => onPatch({ [f.key]: e.target.value })} className="input mt-1 py-1.5 text-xs" />
                </label>
              );
            }
            if (f.type === "select") {
              return (
                <label key={f.key} htmlFor={fid} className="block">
                  <span className="text-[11px] font-semibold text-ink-soft">{f.label}</span>
                  <select id={fid} value={String(v ?? "")} onChange={(e) => onPatch({ [f.key]: e.target.value })} className="input mt-1 py-1.5 text-xs">
                    {(f.options ?? []).map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
              );
            }
            if (f.type === "toggle") {
              return (
                <label key={f.key} htmlFor={fid} className="flex min-h-9 items-center gap-2 text-xs font-medium">
                  <input id={fid} type="checkbox" checked={!!v} onChange={(e) => onPatch({ [f.key]: e.target.checked })} className="h-4 w-4 accent-[var(--color-brand)]" />
                  {f.label}
                </label>
              );
            }
            if (f.type === "image") {
              return (
                <div key={f.key}>
                  <span className="text-[11px] font-semibold text-ink-soft">{f.label}</span>
                  <div className="mt-1">
                    <ImagePicker
                      value={String(v ?? "")}
                      onChange={(url) => onPatch({ [f.key]: url })}
                      media={media}
                      uploading={uploading}
                      fileRef={fileRef}
                      onUploadFor={onUploadFor}
                    />
                  </div>
                </div>
              );
            }
            return (
              <label key={f.key} htmlFor={fid} className="block">
                <span className="text-[11px] font-semibold text-ink-soft">{f.label}</span>
                <input id={fid} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => onPatch({ [f.key]: e.target.value })} className="input mt-1 py-1.5 text-xs" />
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Theme editor                                                         */
/* ------------------------------------------------------------------ */

const PRESETS: Array<{ name: string; colors: Partial<Theme> }> = [
  { name: "Terracotta", colors: { primary: "#ef4d22", accent: "#f2c14e", background: "#fff8ee", surface: "#ffffff", ink: "#1d1712", muted: "#6d6458" } },
  { name: "Forest", colors: { primary: "#1b6b4a", accent: "#d8b25a", background: "#f6f5ef", surface: "#ffffff", ink: "#13251c", muted: "#5d6b63" } },
  { name: "Midnight", colors: { primary: "#4d6bfe", accent: "#f6c453", background: "#0f1424", surface: "#181f36", ink: "#f3f5fb", muted: "#a5adc9" } },
  { name: "Rose", colors: { primary: "#c0265c", accent: "#f0b67f", background: "#fff7f8", surface: "#ffffff", ink: "#26141b", muted: "#7a6069" } },
];

function ThemeEditor({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  return (
    <div className="mt-4 space-y-5">
      <div>
        <p className="label">Palette presets</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => onChange({ ...theme, ...p.colors } as Theme)}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-line bg-cream px-2.5 py-2 text-left text-xs font-semibold transition hover:border-ink/30"
            >
              <span className="flex -space-x-1">
                <span className="h-5 w-5 rounded-full border border-white" style={{ background: p.colors.primary }} />
                <span className="h-5 w-5 rounded-full border border-white" style={{ background: p.colors.accent }} />
                <span className="h-5 w-5 rounded-full border border-white" style={{ background: p.colors.background }} />
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="label">Colours</p>
        {THEME_FIELDS.map((f) => (
          <label key={f.key} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream px-3 py-2">
            <span className="text-xs font-semibold text-ink-soft">{f.label}</span>
            <span className="flex items-center gap-2">
              <input
                type="text"
                value={String(theme[f.key] ?? "")}
                onChange={(e) => onChange({ ...theme, [f.key]: e.target.value })}
                className="w-20 rounded-lg border border-line bg-white px-2 py-1 font-mono text-[11px]"
                aria-label={`${f.label} hex`}
              />
              <input
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(String(theme[f.key])) ? String(theme[f.key]) : "#000000"}
                onChange={(e) => onChange({ ...theme, [f.key]: e.target.value })}
                className="h-7 w-8 cursor-pointer rounded border border-line bg-white p-0.5"
                aria-label={`${f.label} picker`}
              />
            </span>
          </label>
        ))}
      </div>

      <div className="space-y-2.5">
        <p className="label">Typography</p>
        <label className="block">
          <span className="text-xs font-semibold text-ink-soft">Heading font</span>
          <select
            value={theme.headingFont}
            onChange={(e) => onChange({ ...theme, headingFont: e.target.value as FontKey })}
            className="input mt-1.5"
          >
            {(Object.keys(FONTS) as FontKey[]).map((k) => (
              <option key={k} value={k}>{FONTS[k].label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-ink-soft">Body font</span>
          <select
            value={theme.bodyFont}
            onChange={(e) => onChange({ ...theme, bodyFont: e.target.value as FontKey })}
            className="input mt-1.5"
          >
            {(Object.keys(FONTS) as FontKey[]).map((k) => (
              <option key={k} value={k}>{FONTS[k].label}</option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <p className="label">Corner radius</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {(Object.keys(RADII) as RadiusKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onChange({ ...theme, radius: k })}
              className={`min-h-10 rounded-lg border px-1 text-[11px] font-semibold transition ${
                theme.radius === k ? "border-ink bg-ink text-cream" : "border-line bg-cream text-muted hover:text-ink"
              }`}
            >
              {RADII[k].label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex min-h-10 items-center gap-2.5 rounded-xl border border-line bg-cream px-3 py-2">
        <input
          type="checkbox"
          checked={theme.dark}
          onChange={(e) => onChange({ ...theme, dark: e.target.checked })}
          className="h-4 w-4 accent-[var(--color-brand)]"
        />
        <span className="text-xs font-semibold text-ink-soft">Dark theme</span>
      </label>
      <p className="text-[11px] text-muted">Theme changes apply to every page on your site. Save the draft to keep them.</p>
    </div>
  );
}
