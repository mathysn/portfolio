"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { ContactMenu } from "@/components/contact/ContactMenu";
import type { Etape } from "@/lib/lieux";
import { apresAffichage } from "@/lib/affichage";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import "./balade.css";

const PHRASE = "Une mission freelance, un poste ou simplement une question : écrivez-moi, je réponds sous 48\u00a0h.";

/** Mots du nom, lettre par lettre : chacune tombe à son tour (`--i`). */
function Nom() {
  const mots = [site.firstName, site.lastName.charAt(0) + site.lastName.slice(1).toLowerCase()];
  return (
    <h1 aria-label={mots.join(" ")}>
      {mots.map((mot, m) => (
        <span key={mot} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...mot].map((lettre, l) => (
            <i key={l} style={{ "--i": (m > 0 ? mots[0].length : 0) + l } as CSSProperties}>
              {lettre}
            </i>
          ))}
          {m === 0 && "\u00a0"}
        </span>
      ))}
    </h1>
  );
}

function Fleche({ sens }: { sens: "gauche" | "droite" }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" shapeRendering="crispEdges">
      <path d={sens === "gauche" ? "M6 1h2v8H6V8H5V7H4V6H3V4h1V3h1V2h1z" : "M2 1h2v1h1v1h1v1h1v2H6v1H5v1H4v1H2z"} />
    </svg>
  );
}

function Projet({ etape }: { etape: Etape & { projet: NonNullable<Etape["projet"]> } }) {
  const { projet, id, cote, nom } = etape;
  return (
    <section id={id} data-cote={cote} className="projet" aria-label={`${projet.titre}, ${nom}`}>
      <button
        type="button"
        data-capture=""
        aria-pressed="false"
        aria-label={`Captures de ${projet.titre} en couleur`}
        className="capture"
      >
        <canvas />
      </button>
      <span aria-hidden="true" className="etiquette">
        Voir en couleur
      </span>
      <div data-panneau="" className="panneau cadre">
        <h2 className={cn(projet.titre.length > 12 && "long")}>{projet.titre}</h2>
        <p>{projet.texte}</p>
        {projet.contexte && <p className="contexte">{projet.contexte}</p>}
        {projet.chiffres.length > 0 && (
          <ul className="chiffres">
            {projet.chiffres.map(({ valeur, libelle }) => (
              <li key={libelle}>
                <b>{valeur}</b> {libelle}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5">
          <Link href={`/projets/${projet.slug}`} className="btn">
            Lire l&apos;étude de cas
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * L'accueil. Le contenu est du HTML ordinaire, rendu par le serveur : un <main> qui défile à l'horizontale,
 * une <section> par arrêt. Le moteur (moteur/moteur.js), chargé après, dessine Lyon derrière et prend la main
 * sur le défilement. React ne re-rend jamais ce composant : le moteur peut donc modifier le DOM sans conflit.
 */
export function Balade({ etapes }: { etapes: Etape[] }) {
  const racine = useRef<HTMLDivElement>(null);
  const premierProjet = etapes.find((e) => e.projet);

  useEffect(() => {
    let demonter: (() => void) | undefined;
    let parti = false;
    apresAffichage(import("./moteur/moteur")).then(({ monterBalade }) => {
      if (!parti && racine.current) demonter = monterBalade(racine.current, etapes);
    });
    return () => {
      parti = true;
      demonter?.();
    };
  }, [etapes]);

  return (
    <div ref={racine} className="balade">
      <canvas data-decor="" aria-hidden="true" />
      <main id="contenu" tabIndex={-1}>
        {etapes.map((etape, i) => {
          if (i === 0)
            return (
              <section key={etape.id} id={etape.id} aria-label="Accueil">
                <Nom />
                <p className="sous-titre">Développeur full-stack à Lyon</p>
                <p className="presentation">
                  Je construis des applications web et des outils. Je cherche des missions freelance ou un CDI.
                </p>
                <div className="mt-5">
                  <a href={`#${premierProjet?.id ?? "contact"}`} className="btn">
                    Commencer la balade
                  </a>
                </div>
              </section>
            );
          if (i === etapes.length - 1)
            return (
              <section key={etape.id} id={etape.id} className="contact" aria-labelledby="titre-contact">
                <h2 id="titre-contact">Travaillons ensemble</h2>
                <div data-panneau="" className="panneau cadre">
                  <p className="mb-3 text-[17px] md:text-xl md:leading-[1.6]">
                    <span className="sr-only">{PHRASE}</span>
                    {[...PHRASE].map((lettre, l) => (
                      <span key={l} data-lettre="" aria-hidden="true">
                        {lettre}
                      </span>
                    ))}
                  </p>
                  <ContactMenu />
                </div>
              </section>
            );
          if (etape.projet) return <Projet key={etape.id} etape={{ ...etape, projet: etape.projet }} />;
          return <section key={etape.id} id={etape.id} data-passage="" aria-hidden="true" />;
        })}
      </main>

      <canvas data-personnages="" aria-hidden="true" />
      <canvas data-chat="" aria-hidden="true" />

      {/* Sur ordinateur, les mêmes flèches en grand sur les bords de l'écran. */}
      <button type="button" data-precedent="" className="bord cadre" aria-label="Étape précédente">
        <Fleche sens="gauche" />
      </button>
      <button type="button" data-suivant="" className="bord cadre" aria-label="Étape suivante">
        <Fleche sens="droite" />
      </button>

      <nav data-barre="" className="barre cadre" aria-label="Plan de la balade">
        <button type="button" data-precedent="" aria-label="Étape précédente">
          <Fleche sens="gauche" />
        </button>
        <div>
          <p data-nom="" aria-live="polite">
            {etapes[0].nom}
          </p>
          <ul>
            {etapes.map((etape, i) => (
              <li key={etape.id}>
                <button
                  type="button"
                  data-point=""
                  data-arret={etape.projet || i === 0 || i === etapes.length - 1 ? "" : undefined}
                  aria-label={etape.nom}
                  title={etape.nom}
                />
              </li>
            ))}
          </ul>
        </div>
        <button type="button" data-suivant="" aria-label="Étape suivante">
          <Fleche sens="droite" />
        </button>
      </nav>

      <div id="plan" popover="auto" className="plan cadre" aria-labelledby="titre-plan">
        <h2 id="titre-plan">Projets</h2>
        <ul className="mt-3 mb-5 grid gap-x-8 md:grid-cols-2">
          {etapes.map(
            ({ id, nom, projet }) =>
              projet && (
                <li key={id} className="border-t-4 border-pousse">
                  <a href={`#${id}`} className="grid min-h-14 content-center gap-0.5 py-1.5 hover:bg-pousse">
                    <span className="font-bouton text-[26px] leading-none">{projet.titre}</span>
                    <span className="text-base leading-[1.3]">{nom}</span>
                  </a>
                </li>
              ),
          )}
        </ul>
        <Link href="/projets" className="lien">
          Voir tous les projets
        </Link>
      </div>
    </div>
  );
}
