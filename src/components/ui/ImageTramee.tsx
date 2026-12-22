"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { seuil, tramer } from "@/lib/trame";
import { cn } from "@/lib/utils";

type ImageTrameeProps = {
  src: string;
  alt: string;
  sizes?: string;
  /**
   * - `vue` : l'image passe en couleur quand elle arrive à l'écran, une seule fois.
   * - `survol` : elle passe en couleur au survol ou au focus de l'élément [data-hote] parent (à l'arrivée sur mobile).
   */
  quand?: "vue" | "survol";
  className?: string;
};

const PAS = 16; // le tramage a 16 niveaux
const DUREE_PAS = 26;

/** Une image en quatre verts tramés, qui se dissout pixel par pixel vers ses vraies couleurs. */
export function ImageTramee({ src, alt, sizes = "100vw", quand = "vue", className }: ImageTrameeProps) {
  const cadre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [etat, setEtat] = useState<"attente" | "prete">("attente");

  useEffect(() => {
    const zone = cadre.current;
    const canvas = toile.current;
    const image = zone?.querySelector("img");
    if (!zone || !canvas || !image) return;

    const fin = new AbortController();
    const { signal } = fin;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const auSurvol = quand === "survol" && matchMedia("(hover: hover)").matches;
    let pixels: ImageData | undefined;
    let niveau = 0; // 0 : quatre verts, 16 : couleur
    let but = 0;
    let minuterie = 0;

    const peindre = () => {
      const contexte = canvas.getContext("2d");
      if (!pixels || !contexte) return;
      const { data, width } = pixels;
      for (let i = 0; i < data.length / 4; i++)
        data[i * 4 + 3] = seuil(i % width, Math.floor(i / width)) < niveau / PAS ? 0 : 255;
      contexte.putImageData(pixels, 0, 0);
    };
    const avancer = () => {
      window.clearTimeout(minuterie);
      if (niveau === but) return;
      niveau = still ? but : niveau + Math.sign(but - niveau);
      peindre();
      minuterie = window.setTimeout(avancer, DUREE_PAS);
    };
    const viser = (niveauVoulu: number) => {
      but = niveauVoulu;
      if (pixels) avancer();
    };

    const preparer = async () => {
      try {
        await image.decode();
      } catch {
        // Image illisible : on laisse le navigateur afficher son texte de remplacement.
      }
      if (signal.aborted) return;
      if (image.naturalWidth > 0 && !(still && quand === "vue")) {
        canvas.width = Math.max(1, Math.round(zone.clientWidth / 2));
        canvas.height = Math.max(1, Math.round(zone.clientHeight / 2));
        pixels = tramer(image, canvas.width, canvas.height);
        peindre();
      }
      setEtat("prete");
      if (pixels) avancer();
    };
    if (image.complete && image.naturalWidth > 0) void preparer();
    else image.addEventListener("load", preparer, { signal, once: true });

    let vue: IntersectionObserver | undefined;
    if (auSurvol) {
      const hote = zone.closest("[data-hote]") ?? zone;
      for (const type of ["pointerenter", "focusin"]) hote.addEventListener(type, () => viser(PAS), { signal });
      for (const type of ["pointerleave", "focusout"]) hote.addEventListener(type, () => viser(0), { signal });
    } else {
      vue = new IntersectionObserver(
        ([entree]) => {
          if (!entree.isIntersecting) return;
          vue?.disconnect();
          // Le temps de voir la version tramée avant qu'elle se colore.
          minuterie = window.setTimeout(() => viser(PAS), 350);
        },
        { threshold: 0.35 },
      );
      vue.observe(zone);
    }

    return () => {
      fin.abort();
      vue?.disconnect();
      window.clearTimeout(minuterie);
    };
  }, [quand, src]);

  return (
    <div ref={cadre} data-trame={etat} className={cn("relative aspect-[16/10] overflow-hidden bg-mousse", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
      <canvas ref={toile} aria-hidden="true" className="absolute inset-0 size-full [image-rendering:pixelated]" />
    </div>
  );
}
