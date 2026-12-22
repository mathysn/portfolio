"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Picto } from "@/components/ui/Picto";
import type { Heading } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** Id of the heading currently being read: the last one that crossed the top third of the viewport. */
function useActiveHeading(headings: Heading[]) {
  const [activeId, setActiveId] = useState(headings[0]?.id);

  useEffect(() => {
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // The observer also fires once on mount, which sets the initial state.
    const update = () => {
      const threshold = window.innerHeight / 3;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= threshold) current = el.id;
      }
      setActiveId(current);
    };

    const observer = new IntersectionObserver(update, { rootMargin: "0px 0px -66% 0px" });
    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [headings]);

  return activeId;
}

function TocLinks({ headings, activeId }: { headings: Heading[]; activeId: string | undefined }) {
  return headings.map((heading) => (
    <a
      key={heading.id}
      href={`#${heading.id}`}
      aria-current={heading.id === activeId ? "location" : undefined}
      className={cn(
        "fleche flex items-center py-1.5 text-base leading-[1.35] hover:underline hover:decoration-2 hover:underline-offset-4 pointer-coarse:py-3",
        heading.level === 3 && "pl-4",
      )}
    >
      {heading.text}
    </a>
  ));
}

/** Sommaire qui suit la lecture (xl et plus). */
export function Toc({ headings }: { headings: Heading[] }) {
  const activeId = useActiveHeading(headings);
  if (headings.length === 0) return null;

  return (
    <nav aria-label="Sur cette page" className="border-t-4 border-encre pt-4">
      <p className="mb-2 font-bouton text-[28px] leading-none">Sur cette page</p>
      <TocLinks headings={headings} activeId={activeId} />
    </nav>
  );
}

/** Le même, replié au-dessus de l'article sous `xl`. Il se referme quand on choisit un titre. */
export function TocDisclosure({ headings, className }: { headings: Heading[]; className?: string }) {
  const activeId = useActiveHeading(headings);
  if (headings.length === 0) return null;

  // Replié d'abord : le titre visé est mesuré à sa place définitive.
  const closeOnLink = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a")) event.currentTarget.closest("details")?.removeAttribute("open");
  };

  return (
    <details className={cn("cadre group", className)}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 font-bouton text-[28px] leading-none hover:bg-relief [&::-webkit-details-marker]:hidden">
        Sur cette page
        <Picto nom="plus" className="transition-[rotate] duration-200 ease-pas group-open:rotate-45" />
      </summary>
      <nav aria-label="Sur cette page" onClick={closeOnLink} className="px-5 pb-4">
        <TocLinks headings={headings} activeId={activeId} />
      </nav>
    </details>
  );
}
