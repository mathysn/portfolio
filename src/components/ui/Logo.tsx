/** Le M chat. Les yeux clignent au survol du lien qui le contient (classe `logo` dans SiteHeader). */
export function Logo({ taille = 28, className }: { taille?: number; className?: string }) {
  return (
    <svg viewBox="0 0 224 224" width={taille} height={taille} fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        d="M80 160L64 160L64 224L0 224L0 0L32 0L32 16L48 16L48 32L64 32L64 48L80 48L80 64L144 64L144 48L160 48L160 32L176 32L176 16L192 16L192 0L224 0L224 224L160 224L160 160L144 160L144 176L128 176L128 192L96 192L96 176L80 176ZM128 160L128 144L96 144L96 160ZM192 96L160 96L160 128L192 128ZM64 128L64 96L32 96L32 128Z"
      />
      <path className="yeux" d="M32 96H64V128H32ZM160 96H192V128H160Z" />
    </svg>
  );
}
