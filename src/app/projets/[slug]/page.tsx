import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/layout/PageTransition";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ChatLecteur } from "@/components/mdx/ChatLecteur";
import { ProjectHero } from "@/components/mdx/ProjectHero";
import { Toc, TocDisclosure } from "@/components/mdx/Toc";
import { ProjectPager } from "@/components/projects/ProjectPager";
import { lieuDuProjet } from "@/lib/lieux";
import { getAdjacentProjects, getAllProjects, getHeadings, getProject } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { cn, gutter } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/projets/${slug}`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { default: Content } = await import(`@content/projets/${slug}.mdx`);
  const headings = getHeadings(slug);
  const { prev, next } = getAdjacentProjects(slug);
  // La page prend la lumière du lieu : claire de jour, sombre de nuit.
  const lieu = lieuDuProjet(getAllProjects(), slug);
  const nuit = lieu.nuit > 0.5;

  return (
    <PageTransition>
      <div data-nuit={nuit ? "" : undefined} className="bg-fond text-encre">
        <main id="contenu" className="pb-20 md:pb-28">
          <ProjectHero project={project} lieu={lieu} />

          <div
            className={cn(
              gutter,
              // Article centré ; dès xl, le sommaire occupe la colonne de droite.
              "grid grid-cols-1 gap-10 pt-14 md:pt-20 xl:grid-cols-[minmax(0,1fr)_minmax(0,700px)_minmax(220px,1fr)] xl:gap-x-10",
            )}
          >
            {headings.length > 1 && (
              <TocDisclosure headings={headings} className="mx-auto w-[calc(100%-8px)] max-w-[692px] xl:hidden" />
            )}
            <article className="prose-verte mx-auto w-full max-w-[700px] min-w-0 xl:col-start-2 xl:row-start-1">
              <Content />
            </article>
            {headings.length > 1 && (
              <aside className="hidden xl:col-start-3 xl:row-start-1 xl:block">
                <div className="sticky top-[88px] max-h-[calc(100dvh-160px)] overflow-y-auto">
                  <Toc headings={headings} />
                </div>
              </aside>
            )}
          </div>

          <div className={cn(gutter, "pt-20 md:pt-28")}>
            <ProjectPager prev={prev} next={next} />
          </div>
        </main>
        <ChatLecteur nuit={nuit} />
      </div>
      <SiteFooter />
    </PageTransition>
  );
}
