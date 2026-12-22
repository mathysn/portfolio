"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import { Logo } from "@/components/ui/Logo";
import { navLinks, site } from "@/lib/site";

const lien = "fleche flex min-h-11 items-center px-2 font-bouton text-[25px] leading-none sm:px-3 sm:text-[28px]";

/**
 * Barre du haut, la même partout. Sur l'accueil, « Projets » ouvre le plan de la balade (popover #plan de Balade.tsx)
 * et « Contact » mène au dernier arrêt ; ailleurs, ce sont des liens vers les pages.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const accueil = pathname === "/";

  return (
    <ViewTransition name="entete" default="none">
      <header
        data-entete=""
        data-nuit=""
        className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-1 bg-fond px-[max(16px,3vw)] text-encre [--fleche:var(--color-pousse)]"
      >
        <Link
          href="/"
          className="logo -ml-2 mr-auto flex min-h-11 items-center gap-2.5 px-2 font-bouton text-[25px] leading-none sm:-ml-3 sm:px-3 sm:text-[28px]"
        >
          <Logo />
          {site.brand}
        </Link>
        <nav aria-label="Navigation principale" className="flex gap-1">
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
    </ViewTransition>
  );
}
