import type { ReactNode } from "react";
import { ImageTramee } from "@/components/ui/ImageTramee";
import { Picto, type NomPicto } from "@/components/ui/Picto";
import { Zoomable } from "@/components/ui/Zoomable";
import { cn } from "@/lib/utils";

/* ── Callout ─────────────────────────────────────────────── */

const calloutPictos: Record<"info" | "success" | "warning", NomPicto> = {
  info: "info",
  success: "coche",
  warning: "alerte",
};

export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: keyof typeof calloutPictos;
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className="cadre mx-1 my-4 flex">
      <span aria-hidden="true" className="grid w-12 flex-none place-items-center bg-encre text-fond">
        <Picto nom={calloutPictos[type]} taille={24} />
      </span>
      <div className="min-w-0 px-5 py-4">
        {title && <p className="font-bouton text-[28px] leading-none">{title}</p>}
        <div className={cn("[&_p+p]:mt-2", title && "mt-2")}>{children}</div>
      </div>
    </aside>
  );
}

/* ── Figure ──────────────────────────────────────────────── */

export function Figure({
  src,
  alt,
  caption,
  label,
}: {
  src?: string;
  alt?: string;
  caption?: string;
  /** Texte affiché tant qu'il n'y a pas d'image. */
  label?: string;
}) {
  const description = alt ?? caption ?? "";
  return (
    <figure className="mx-1 my-4 flex flex-col gap-4">
      {src ? (
        <Zoomable src={src} alt={description} caption={caption}>
          <ImageTramee src={src} alt={description} sizes="(min-width: 1280px) 720px, 100vw" />
        </Zoomable>
      ) : (
        <div className="cadre grid aspect-[16/10] place-items-center bg-[repeating-linear-gradient(135deg,var(--relief)_0_4px,transparent_4px_16px)]">
          <span className="bg-fond px-3 py-1">{label ?? "capture"}</span>
        </div>
      )}
      {caption && <figcaption className="text-base leading-[1.5]">{caption}</figcaption>}
    </figure>
  );
}

/* ── Stats ───────────────────────────────────────────────── */

export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="mx-1 my-4 cadre">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={cn(
            "flex flex-row-reverse items-center justify-end gap-5 px-5 py-4 sm:gap-7",
            i > 0 && "border-t-4 border-encre",
          )}
        >
          <dt className="leading-[1.4]">{item.label}</dt>
          <dd className="min-w-[3.2ch] flex-none font-chapeau text-[54px] leading-[40px]">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── TechStack ───────────────────────────────────────────── */

export function TechStack({ groups }: { groups: { label: string; items: string[] }[] }) {
  return (
    <dl className="my-4 grid gap-x-6 gap-y-4 sm:grid-cols-[auto_1fr]">
      {groups.map((group) => (
        <div key={group.label} className="contents">
          <dt className="font-bouton text-[28px] leading-none sm:pt-1">{group.label}</dt>
          <dd className="max-sm:-mt-2">{group.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Steps ───────────────────────────────────────────────── */

/** Des arrêts reliés par une ligne, comme le plan de la balade. */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="my-4">{children}</ol>;
}

export function Step({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <li className="group/step relative pb-7 pl-11 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute top-3 -bottom-3 left-[14px] w-1 bg-encre group-last/step:hidden"
      />
      <span
        aria-hidden="true"
        className="cadre absolute top-1.5 left-2 size-4 bg-relief group-last/step:bg-encre"
      />
      <p className="font-bouton text-[28px] leading-none">{title}</p>
      {children && <div className="mt-2">{children}</div>}
    </li>
  );
}

/* ── Quote ───────────────────────────────────────────────── */

export function Quote({ author, role, children }: { author: string; role?: string; children: ReactNode }) {
  return (
    <figure className="cadre mx-1 my-4 flex flex-col gap-5 p-6">
      <blockquote className="font-chapeau text-[34px] leading-[1.05] [&_p]:font-[inherit]">{children}</blockquote>
      <figcaption>
        <span className="block font-bouton text-[28px] leading-none">{author}</span>
        {role && <span className="mt-1 block text-base">{role}</span>}
      </figcaption>
    </figure>
  );
}

/* ── LinkCard ────────────────────────────────────────────── */

export function LinkCard({
  href,
  title,
  meta,
  stars,
}: {
  href: string;
  title: string;
  meta?: string;
  stars?: number;
}) {
  const details = [meta, stars != null && `${stars.toLocaleString("fr-FR")} étoiles`].filter(Boolean).join(" · ");
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="cadre mx-1 my-4 flex items-center gap-4 px-5 py-4 hover:bg-relief"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bouton text-[28px] leading-none">{title}</span>
        {details && <span className="mt-1.5 block text-base">{details}</span>}
      </span>
      <Picto nom="dehors" taille={24} className="flex-none" />
    </a>
  );
}

/* ── Accordion ───────────────────────────────────────────── */

export function Accordion({ children }: { children: ReactNode }) {
  return <div className="cadre mx-1 my-4">{children}</div>;
}

export function AccordionItem({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group not-first:border-t-4 not-first:border-encre">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-bouton text-[28px] leading-none hover:bg-relief [&::-webkit-details-marker]:hidden">
        {title.replace(/ ([?!:;])/g, "\u00a0$1")}
        <Picto nom="plus" className="flex-none transition-[rotate] duration-200 ease-pas group-open:rotate-45" />
      </summary>
      <div className="px-5 pt-1 pb-5">{children}</div>
    </details>
  );
}
