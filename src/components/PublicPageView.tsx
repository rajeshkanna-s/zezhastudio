import SectionRenderer, { type ModuleRenderData, type SubmitAction } from "./SectionRenderer";
import { SiteFooter, SiteNav, type SiteBrand } from "./SiteChrome";
import { themeStyle } from "@/lib/theme";
import type { Section, Theme } from "@/lib/types";

export interface PublicPageProps {
  theme: Theme;
  brand: SiteBrand;
  pages: Array<{ title: string; slug: string; isHome?: boolean }>;
  currentSlug?: string;
  sections: Section[];
  linkBase: string;
  interactive?: boolean;
  getModuleData?: (moduleId: string) => ModuleRenderData | null;
  submitAction?: SubmitAction;
}

export default function PublicPageView({
  theme,
  brand,
  pages,
  currentSlug,
  sections,
  linkBase,
  interactive = true,
  getModuleData,
  submitAction,
}: PublicPageProps) {
  const visible = sections.filter((s) => !s.hidden);
  return (
    <div style={themeStyle(theme)} className="flex min-h-screen flex-col">
      <SiteNav brand={brand} pages={pages} currentSlug={currentSlug} linkBase={linkBase} interactive={interactive} />
      <main className="flex-1">
        {visible.map((section) => {
          const moduleData =
            section.type === "modules" && getModuleData ? getModuleData(String(section.props?.moduleId ?? "")) : null;
          return (
            <SectionRenderer
              key={section.id}
              section={section}
              theme={theme}
              ctx={{
                mode: interactive ? "live" : "canvas",
                linkBase,
                tenant: brand,
                moduleData,
                submitAction,
                pageSlug: currentSlug ?? null,
              }}
            />
          );
        })}
      </main>
      <SiteFooter brand={brand} pages={pages} linkBase={linkBase} interactive={interactive} />
    </div>
  );
}
