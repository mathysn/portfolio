import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { Balade } from "@/components/balade/Balade";
import { PageTransition } from "@/components/layout/PageTransition";
import { composerBalade } from "@/lib/lieux";
import { getAllProjects } from "@/lib/projects";
import { pageMetadata, personJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

/** Version allégée d'une capture : le moteur la dessine dans un canvas, sans passer par <Image>. */
const alleger = (src: string) => getImageProps({ src, alt: "", width: 600, height: 375 }).props.src;

export default function HomePage() {
  const etapes = composerBalade(getAllProjects()).map((etape) =>
    etape.projet
      ? { ...etape, projet: { ...etape.projet, captures: etape.projet.captures.map(alleger) } }
      : etape,
  );

  return (
    <>
      <script
        type="application/ld+json"
        // `<` escaped so no string in the data can close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c") }}
      />
      <PageTransition>
        <Balade etapes={etapes} />
      </PageTransition>
    </>
  );
}
