import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";
import { cn, gutter } from "@/lib/utils";

/** Pied de page, avec l'invitation à écrire. `sobre` : sans elle, pour la page Contact. */
export function SiteFooter({ sobre = false }: { sobre?: boolean }) {
  return (
    <footer data-nuit="" className="border-t-4 border-encre bg-fond text-encre">
      <div className={cn(gutter, "flex flex-col gap-12 py-10", !sobre && "md:py-16")}>
        {!sobre && (
          <div className="flex flex-col items-start gap-5">
            <h2 className="font-titre text-[61.5px] leading-[0.86] md:text-[82px]">Travaillons ensemble</h2>
            <p className="max-w-[32em]">
              Une mission freelance, un poste ou simplement une question : écrivez-moi, je réponds sous 48&nbsp;h.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${site.email}`} className="btn">
                Écrire un email
              </a>
              <Link href="/contact" className="btn btn-clair">
                Autres contacts
              </Link>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 font-bouton text-[26px] leading-none">
          <Link href="/" className="logo mr-auto flex min-h-11 items-center gap-2.5">
            <Logo />
            Mathys Nourry
          </Link>
          <a href={site.links.github.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center hover:text-doux">
            GitHub
          </a>
          <a href={site.links.linkedin.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center hover:text-doux">
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
