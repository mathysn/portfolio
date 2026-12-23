"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { apresAffichage } from "@/lib/affichage";
import type { CleLieu } from "@/lib/lieux";
import { cn } from "@/lib/utils";
import "./balade.css";

type SceneProps = {
  lieu: { cle: CleLieu; nom: string; nuit: number; eau?: boolean; aube?: boolean };
  as?: "header" | "div";
  className?: string;
  children: ReactNode;
};

/**
 * Un lieu de Lyon animé derrière un titre. Le texte se pose dans le ciel : garder en bas assez de place pour
 * les bâtiments (environ 400px sur ordinateur, 300px sur téléphone). Une seule scène par page.
 */
export function Scene({ lieu, as: Balise = "div", className, children }: SceneProps) {
  const zone = useRef<HTMLDivElement>(null);
  const { cle, nom, nuit, eau, aube } = lieu;

  useEffect(() => {
    let demonter: (() => void) | undefined;
    let parti = false;
    apresAffichage(import("./moteur/moteur")).then(({ monterScene }) => {
      if (!parti && zone.current) demonter = monterScene(zone.current, { k: cle, nom, nuit, eau, aube });
    });
    return () => {
      parti = true;
      demonter?.();
    };
  }, [cle, nom, nuit, eau, aube]);

  return (
    <Balise ref={zone} data-nuit={nuit > 0.5 ? "" : undefined} className={cn("scene text-encre", className)}>
      <canvas data-decor="" aria-hidden="true" />
      <canvas data-personnages="" aria-hidden="true" />
      {children}
    </Balise>
  );
}
