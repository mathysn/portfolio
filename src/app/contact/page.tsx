import type { Metadata } from "next";
import { Scene } from "@/components/balade/Scene";
import { ContactMenu } from "@/components/contact/ContactMenu";
import { PageTransition } from "@/components/layout/PageTransition";
import { lieuNomme } from "@/lib/lieux";
import { pageMetadata } from "@/lib/seo";
import { cn, gutter } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Une mission freelance, un poste ou une question : écrivez-moi, je réponds sous 48 h.",
  path: "/contact",
});

/** Le dernier arrêt de la balade, en page à part entière. */
export default function ContactPage() {
  return (
    <PageTransition>
      <Scene lieu={lieuNomme("confluence")} className="min-h-dvh pt-14">
        <main id="contenu" className={cn(gutter, "pt-8 pb-[300px] md:pt-12")}>
          <h1 className="font-titre text-[61.5px] leading-[0.86] sm:text-[82px] lg:text-[123px]">Travaillons ensemble</h1>
          <div data-panneau="" className="cadre mt-8 ml-1 max-w-[500px] bg-fond p-5 md:mt-10 md:p-6">
            <p className="mb-3 md:text-xl md:leading-[1.6]">
              Une mission freelance, un poste ou simplement une question : écrivez-moi, je réponds sous 48&nbsp;h.
            </p>
            <ContactMenu />
          </div>
        </main>
      </Scene>
    </PageTransition>
  );
}
