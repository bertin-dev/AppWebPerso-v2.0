import { getPosts, getProjects } from "@/lib/data";
import { PLATFORMS, site } from "@/lib/site";
import { CommandPalette, type PaletteItem } from "@/components/command-palette";
import { PageTransition } from "@/components/motion/page-transition";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const items: PaletteItem[] = [
    ...site.nav.map((n) => ({ label: n.label, href: n.href, group: "Pages" as const })),
    ...Object.entries(PLATFORMS).map(([k, p]) => ({ label: `Devis — ${p.label}`, href: `/services/${k}`, group: "Actions" as const })),
    { label: "M'écrire un e-mail", href: `mailto:${site.email}`, group: "Actions", hint: site.email },
    ...projects.map((p) => ({ label: p.title, href: `/portfolio/${p.slug}`, group: "Projets" as const, hint: p.company ?? PLATFORMS[p.platform].short })),
    ...posts.map((p) => ({ label: p.title, href: `/blog/${p.slug}`, group: "Articles" as const, hint: p.post_categories?.name })),
  ];

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded focus:bg-surface-2 focus:px-3 focus:py-2"
      >
        Aller au contenu
      </a>
      <SiteHeader search={<CommandPalette items={items} />} />
      <main id="contenu" className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter />
    </>
  );
}
