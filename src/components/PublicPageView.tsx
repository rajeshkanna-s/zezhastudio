import SectionRenderer, { type ModuleRenderData, type SubmitAction } from "./SectionRenderer";
import { SiteFooter, SiteNav, type SiteBrand } from "./SiteChrome";
import { resolveDesignStyle, themeStyle } from "@/lib/theme";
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
  const designStyle = brand.designStyle ?? resolveDesignStyle(theme, brand.slug);
  const resolvedBrand: SiteBrand = { ...brand, designStyle };
  return (
    <div style={themeStyle(theme)} data-design-style={designStyle} className="flex min-h-screen flex-col">
      <SiteNav
        brand={resolvedBrand}
        pages={pages}
        currentSlug={currentSlug}
        linkBase={linkBase}
        interactive={interactive}
        designStyle={designStyle}
      />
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
                tenant: resolvedBrand,
                moduleData,
                submitAction,
                pageSlug: currentSlug ?? null,
                designStyle,
              }}
            />
          );
        })}
      </main>
      <SiteFooter
        brand={resolvedBrand}
        pages={pages}
        linkBase={linkBase}
        interactive={interactive}
        designStyle={designStyle}
      />
    </div>
  );
}
