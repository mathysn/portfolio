import Link from "next/link";
import { Picto } from "@/components/ui/Picto";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

type PagerProject = Pick<Project, "slug" | "title"> | undefined;

const carte = "cadre mx-1 flex flex-col gap-3 px-5 py-5 hover:bg-relief sm:px-6";
const sens = "flex items-center gap-2.5 text-base";
const titre = "font-titre text-[41px] leading-[0.9] sm:text-[51px]";

export function ProjectPager({ prev, next }: { prev: PagerProject; next: PagerProject }) {
  if (!prev && !next) return null;
  // Sur téléphone, « suivant » passe en premier.
  return (
    <nav aria-label="Autres études de cas" className="grid gap-8 md:grid-cols-2">
      {prev ? (
        <Link href={`/projets/${prev.slug}`} className={carte}>
          <span className={sens}>
            <Picto nom="gauche" /> Projet précédent
          </span>
          <span className={titre}>{prev.title}</span>
        </Link>
      ) : (
        <span className="hidden md:block" />
      )}
      {next && (
        <Link href={`/projets/${next.slug}`} className={cn(carte, "max-md:order-first md:items-end md:text-right")}>
          <span className={sens}>
            Projet suivant <Picto nom="droite" />
          </span>
          <span className={titre}>{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
