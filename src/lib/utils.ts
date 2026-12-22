import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Page column: horizontal gutter (20 → 32 → 48 → 64 → 120px) and a 1440px max width,
 * so content never exceeds 1200px on very large screens (the scenes stay full-bleed).
 */
export const gutter = "mx-auto w-full max-w-[1440px] px-5 sm:px-8 md:px-12 lg:px-16 xl:px-[120px]";

export function isExternal(href: string) {
  return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");
}
