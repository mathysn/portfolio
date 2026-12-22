import Link from "next/link";
import { ImageTramee } from "@/components/ui/ImageTramee";
import type { Project } from "@/lib/projects";

export type ProjetEnGrille = Pick<Project, "slug" | "title" | "summary" | "category" | "kind" | "year" | "stack"> & {
  image?: string;
  lieu?: string;
};

/** Carte de la page Projets. La capture est en quatre verts et passe en couleur au survol. */
export function ProjectCard({ project }: { project: ProjetEnGrille }) {
  return (
    <article data-hote="" className="cadre group relative flex flex-col">
      {project.image ? (
        <ImageTramee src={project.image} alt="" quand="survol" sizes="(min-width: 768px) 600px, 100vw" />
      ) : (
        <div className="aspect-[16/10] bg-mousse" />
      )}
      {project.lieu && (
        <span className="absolute top-0 left-0 bg-encre px-3 py-1 text-base text-fond">{project.lieu}</span>
      )}
      <div className="flex flex-1 flex-col gap-3 border-t-4 border-encre p-5 transition-colors duration-150 ease-pas group-hover:bg-relief sm:p-6">
        <h2 className="font-titre text-[41px] leading-[0.9] sm:text-[51px]">
          <Link href={`/projets/${project.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {project.title}
          </Link>
        </h2>
        <p className="text-pretty">{project.summary}</p>
        <p className="mt-auto flex flex-wrap justify-between gap-x-6 gap-y-1 pt-3 text-base">
          <span>{project.stack.slice(0, 3).join(", ")}</span>
          <span>{project.year}</span>
        </p>
      </div>
    </article>
  );
}
