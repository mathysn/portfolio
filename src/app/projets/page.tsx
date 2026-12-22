import type { Metadata } from "next";
import { PageTransition } from "@/components/layout/PageTransition";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProjectsExplorer } from "@/components/projects/ProjectsExplorer";
import { lieuDuProjet } from "@/lib/lieux";
import { getAllProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { cn, gutter } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Projets",
  description: "Applications web, API et outils open source, du plus récent au plus ancien.",
  path: "/projets",
});

export default function ProjectsPage() {
  const all = getAllProjects();
  // Seulement ce que les cartes affichent : le reste n'a pas à partir dans le navigateur.
  const projects = all.map(({ slug, title, summary, category, kind, year, stack, cover, balade }) => {
    const lieu = lieuDuProjet(all, slug);
    return {
      slug,
      title,
      summary,
      category,
      kind,
      year,
      stack,
      image: balade.captures[0] ?? cover,
      lieu: lieu.dansLaBalade ? lieu.nom : undefined,
    };
  });

  return (
    <PageTransition>
      <div className="flex min-h-dvh flex-col">
        <main id="contenu" className={cn(gutter, "flex-1 pt-[92px] pb-16 md:pt-[120px] md:pb-24")}>
          <h1 className="font-titre text-[82px] leading-[0.86] md:text-[123px]">Projets</h1>
          <p className="mt-4 mb-6 max-w-[34em]">
            Du plus récent au plus ancien. Chacun a son lieu dans la balade de l&apos;accueil.
          </p>
          <ProjectsExplorer projects={projects} />
        </main>
        <SiteFooter />
      </div>
    </PageTransition>
  );
}
