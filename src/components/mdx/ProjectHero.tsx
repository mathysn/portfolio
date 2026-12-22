import Link from "next/link";
import type { ComponentProps, CSSProperties } from "react";
import { Scene } from "@/components/balade/Scene";
import { ImageTramee } from "@/components/ui/ImageTramee";
import { Picto } from "@/components/ui/Picto";
import { Zoomable } from "@/components/ui/Zoomable";
import type { Project } from "@/lib/projects";
import { cn, gutter } from "@/lib/utils";

type Lieu = ComponentProps<typeof Scene>["lieu"] & { dansLaBalade: boolean };

/** En-tête d'une étude de cas : le titre dans le ciel du lieu, puis la fiche d'identité et la couverture. */
export function ProjectHero({ project, lieu }: { project: Project; lieu: Lieu }) {
  const meta = [
    { label: "Rôle", value: project.role },
    { label: "Période", value: project.period },
    { label: "Équipe", value: project.team },
    { label: "Technique", value: project.stack.slice(0, 3).join(", ") },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  return (
    <>
      <Scene as="header" lieu={lieu} className="min-h-dvh border-b-4 border-encre pt-14">
        <div className={cn(gutter, "@container flex flex-col items-start pt-8 pb-[300px] md:pt-12")}>
          <Link
            href={lieu.dansLaBalade ? `/#${project.slug}` : "/projets"}
            className="inline-flex min-h-11 items-center gap-3 font-bouton text-[28px] leading-none hover:underline hover:decoration-4 hover:underline-offset-4"
          >
            <Picto nom="gauche" />
            {lieu.dansLaBalade ? lieu.nom : "Tous les projets"}
          </Link>
          {/* Sur ordinateur, le titre tient sur une ligne : sa taille baisse avec sa longueur. */}
          <h1
            style={{ "--chars": project.title.length } as CSSProperties}
            className="mt-4 font-titre text-[61.5px] leading-[0.86] sm:text-[82px] lg:text-[length:min(164px,calc(100cqi/(var(--chars)*0.42)))] lg:whitespace-nowrap"
          >
            {project.title}
          </h1>
          <div data-panneau="" className="cadre mt-7 ml-1 max-w-[500px] bg-fond p-5 md:p-6">
            <p className="text-pretty md:text-xl md:leading-[1.6]">{project.summary}</p>
            {(project.demo || project.repo) && (
              <div className="mt-5 flex flex-wrap gap-3">
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn">
                    {project.demoLabel === "Démo" ? "Voir la démo" : project.demoLabel}
                    <Picto nom="dehors" />
                  </a>
                )}
                {project.repo && (
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("btn", project.demo && "btn-clair")}
                  >
                    Code source
                    <Picto nom="dehors" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </Scene>

      <div className={cn(gutter, "flex flex-col gap-10 pt-10 md:gap-14 md:pt-14")}>
        <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map((item) => (
            <div key={item.label} className="border-t-4 border-encre pt-3">
              <dt className="font-bouton text-[28px] leading-none">{item.label}</dt>
              <dd className="mt-1.5">{item.value}</dd>
            </div>
          ))}
        </dl>

        {project.cover && (
          <Zoomable src={project.cover} alt={`Couverture de ${project.title}`}>
            <ImageTramee
              src={project.cover}
              alt={`Couverture de ${project.title}`}
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="md:aspect-[2/1]"
            />
          </Zoomable>
        )}
      </div>
    </>
  );
}
