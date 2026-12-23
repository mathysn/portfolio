"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Logo } from "@/components/ui/Logo";
import { navLinks, site } from "@/lib/site";

const lien = "fleche flex min-h-11 items-center px-1 font-bouton text-[25px] leading-none min-[390px]:px-2 sm:px-3 sm:text-[28px]";

/** Le contour de focus n'apparaît qu'à la touche Tab : ni au clic, ni quand on se déplace avec les flèches. */
function useContourAuTab() {
  useEffect(() => {
    const fin = new AbortController();
    const options = { signal: fin.signal, capture: true };
    const sansContour = (oui: boolean) => document.documentElement.toggleAttribute("data-sans-contour", oui);
    window.addEventListener("pointerdown", () => sansContour(true), options);
    window.addEventListener(
      "keydown",
      ({ key }) => {
        if (key === "Tab") sansContour(false);
        else if (key.startsWith("Arrow") || key.startsWith("Page")) sansContour(true);
      },
      options,
    );
    return () => fin.abort();
  }, []);
}

/**
 * Barre du haut, la même partout. Sur l'accueil, « Projets » ouvre le plan de la balade (popover #plan de Balade.tsx)
 * et « Contact » mène au dernier arrêt ; ailleurs, ce sont des liens vers les pages.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const accueil = pathname === "/";
  useContourAuTab();

  return (
    <header
      data-entete=""
      data-nuit=""
      className="fixed inset-x-0 top-0 z-40 flex h-14 items-center bg-fond px-[max(16px,3vw)] sm:gap-1 text-encre [--fleche:var(--color-pousse)]"
    >
      <Link
        href="/"
        className="logo -ml-2 mr-auto flex min-h-11 items-center gap-1.5 px-2 font-bouton min-[390px]:gap-2.5 text-[25px] leading-none sm:-ml-3 sm:px-3 sm:text-[28px]"
      >
        <Logo />
        {/* Sous 360px de large, il n'y a la place que pour le logo. */}
        <span className="max-[359px]:sr-only">{site.brand}</span>
      </Link>
      <nav aria-label="Navigation principale" className="flex sm:gap-1">
        {accueil ? (
          <>
            <button type="button" data-lien="projets" popoverTarget="plan" className={lien}>
              Projets
            </button>
            <a href="#contact" data-lien="contact" className={lien}>
              Contact
            </a>
          </>
        ) : (
          navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "true" : undefined}
              className={lien}
            >
              {label}
            </Link>
          ))
        )}
      </nav>
    </header>
  );
}
