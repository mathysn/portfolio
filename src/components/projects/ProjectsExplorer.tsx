"use client";

import { useState } from "react";
import type { ProjectKind } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { ProjectCard, type ProjetEnGrille } from "./ProjectCard";

type Filtre = "tous" | ProjectKind;

const libelles: Record<Filtre, string> = {
  tous: "Tous",
  web: "Web",
  api: "API",
  mobile: "Mobile",
  oss: "Open source",
};

/** Filtre et grille. Seules les catégories qui ont au moins un projet apparaissent. */
export function ProjectsExplorer({ projects }: { projects: ProjetEnGrille[] }) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const compte = (f: Filtre) => (f === "tous" ? projects.length : projects.filter((p) => p.kind.includes(f)).length);
  const filtres = (Object.keys(libelles) as Filtre[]).filter((f) => compte(f) > 0);
  const visibles = projects.filter((p) => filtre === "tous" || p.kind.includes(filtre));

  return (
    <>
      {filtres.length > 2 && (
        <div role="group" aria-label="Filtrer les projets" className="-ml-3 flex flex-wrap gap-x-2">
          {filtres.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filtre}
              onClick={() => setFiltre(f)}
              className="fleche flex min-h-11 items-center px-3 font-bouton text-[28px] leading-none"
            >
              {libelles[f]}
              <span className="ml-2 font-sans text-base">{compte(f)}</span>
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {visibles.length > 1 ? `${visibles.length} projets affichés` : "1 projet affiché"}
      </p>
      {/* La clé relance l'apparition des cartes à chaque changement de filtre. */}
      <div key={filtre} className={cn("grille mt-6 grid gap-8 px-1 md:grid-cols-2 md:gap-10")}>
        {visibles.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </>
  );
}
