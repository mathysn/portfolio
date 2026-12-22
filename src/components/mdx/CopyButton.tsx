"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

/** Copie le code du bloc qui l'entoure. */
export function CopyButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    // Empty code lines are rendered as a single space: strip trailing whitespace per line.
    const code = event.currentTarget.closest("[data-code-frame]")?.querySelector("pre code")?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(code.replace(/[ \t]+$/gm, ""));
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-11 flex-none px-4 font-bouton text-[26px] leading-none hover:bg-relief"
    >
      <span aria-live="polite">{copied ? "Copié" : "Copier"}</span>
    </button>
  );
}
