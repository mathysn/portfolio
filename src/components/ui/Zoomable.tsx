"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Picto } from "./Picto";

type ZoomableProps = {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  /** L'image recadrée qui ouvre la grande. */
  children: ReactNode;
};

/**
 * Entoure une image d'un bouton qui l'ouvre en entier dans un <dialog> natif
 * (Échap, focus et premier plan gérés par le navigateur). La grande image n'est chargée qu'à l'ouverture.
 */
export function Zoomable({ src, alt, caption, className, children }: ZoomableProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);

  const open = () => {
    setOpened(true);
    dialogRef.current?.showModal();
  };

  return (
    <>
      <button
        type="button"
        data-hote=""
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`Agrandir l'image : ${alt}`}
        className={cn("cadre group/zoom relative block w-full cursor-zoom-in text-left", className)}
      >
        {children}
        <span
          aria-hidden="true"
          className="absolute right-0 bottom-0 grid size-11 place-items-center bg-encre text-fond pointer-fine:opacity-0 pointer-fine:group-hover/zoom:opacity-100 pointer-fine:group-focus-visible/zoom:opacity-100"
        >
          <Picto nom="loupe" />
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={alt}
        data-lightbox
        data-nuit=""
        // Un clic n'importe où referme.
        onClick={() => dialogRef.current?.close()}
        className="lightbox m-0 h-dvh max-h-none w-full max-w-none cursor-zoom-out border-0 bg-transparent p-0 text-encre"
      >
        <div className="flex h-full flex-col items-center justify-center gap-5 px-4 py-16 sm:px-8">
          {opened && (
            <Image
              src={src}
              alt={alt}
              width={1600}
              height={1000}
              sizes="92vw"
              className="cadre h-auto max-h-[calc(100dvh-180px)] w-auto max-w-full"
            />
          )}
          {caption && <p className="max-w-180 text-center text-base">{caption}</p>}
        </div>
        <button
          type="button"
          aria-label="Fermer"
          className="absolute top-4 right-4 grid size-12 place-items-center bg-encre text-fond hover:bg-doux sm:top-6 sm:right-6"
        >
          <Picto nom="croix" />
        </button>
      </dialog>
    </>
  );
}
