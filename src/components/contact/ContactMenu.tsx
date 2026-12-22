"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

const ligne =
  "group/ligne flex w-full min-h-11 items-center text-left font-bouton text-[30px] leading-none hover:text-doux focus-visible:text-doux";
const curseur =
  "mr-2.5 h-4 w-2.5 flex-none bg-encre [clip-path:polygon(0_0,100%_50%,0_100%)] opacity-0 group-hover/ligne:opacity-100 group-focus-visible/ligne:opacity-100";
const detail = "ml-auto pl-3 font-sans text-base leading-tight text-encre max-[1100px]:hidden";

/** Email, copie de l'adresse, GitHub et LinkedIn, comme un menu de jeu. */
export function ContactMenu() {
  const [copie, setCopie] = useState<"non" | "oui" | "echec">("non");
  const minuterie = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(minuterie.current), []);

  async function copier() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopie("oui");
    } catch {
      setCopie("echec");
    }
    window.clearTimeout(minuterie.current);
    minuterie.current = window.setTimeout(() => setCopie("non"), 2600);
  }

  return (
    <ul>
      <li>
        <a href={`mailto:${site.email}`} className={ligne}>
          <span aria-hidden="true" className={curseur} />
          Écrire un email
          <span className={detail}>{site.email}</span>
        </a>
      </li>
      <li>
        <button type="button" onClick={copier} className={ligne}>
          <span aria-hidden="true" className={curseur} />
          <span aria-live="polite">
            {/* Si le navigateur refuse la copie, on montre l'adresse à la place. */}
            {copie === "oui" ? "Adresse copiée" : copie === "echec" ? site.email : "Copier l'adresse"}
          </span>
        </button>
      </li>
      {[
        { nom: "GitHub", ...site.links.github },
        { nom: "LinkedIn", ...site.links.linkedin },
      ].map(({ nom, url, handle }) => (
        <li key={nom}>
          <a href={url} target="_blank" rel="me noopener noreferrer" className={ligne}>
            <span aria-hidden="true" className={curseur} />
            {nom}
            <span className={detail}>{handle}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
