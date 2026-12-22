import Link from "next/link";
import { Scene } from "@/components/balade/Scene";
import { PageTransition } from "@/components/layout/PageTransition";
import { lieuNomme } from "@/lib/lieux";
import { cn, gutter } from "@/lib/utils";

export default function NotFound() {
  return (
    <PageTransition>
      <Scene lieu={lieuNomme("partdieu")} className="min-h-dvh pt-14">
        <main id="contenu" className={cn(gutter, "flex flex-col items-start gap-5 pt-8 pb-[400px] md:pt-12")}>
          <h1 className="font-titre text-[61.5px] leading-[0.86] sm:text-[82px] lg:text-[123px]">Page introuvable</h1>
          <div data-panneau="" className="cadre ml-1 max-w-[500px] bg-fond p-5 md:p-6">
            <p className="mb-5 md:text-xl md:leading-[1.6]">Aucun train ne s&apos;arrête à cette adresse.</p>
            <Link href="/" className="btn">
              Revenir à l&apos;accueil
            </Link>
          </div>
        </main>
      </Scene>
    </PageTransition>
  );
}
