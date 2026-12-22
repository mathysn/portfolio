/** Petits dessins en pixels, une chaîne par ligne. Ils prennent la couleur du texte. */
const dessins = {
  info: ["....", ".##.", ".##.", "....", ".##.", ".##.", ".##.", "...."],
  coche: ["........", ".......#", "......##", "#....##.", "##..##..", ".####...", "..##....", "........"],
  alerte: [".##.", ".##.", ".##.", ".##.", "....", ".##.", ".##.", "...."],
  croix: ["##....##", "###..###", ".######.", "..####..", "..####..", ".######.", "###..###", "##....##"],
  plus: ["...##...", "...##...", "...##...", "########", "########", "...##...", "...##...", "...##..."],
  droite: ["...##...", "...###..", "######..", "#######.", "#######.", "######..", "...###..", "...##..."],
  gauche: ["...##...", "..###...", "..######", ".#######", ".#######", "..######", "..###...", "...##..."],
  dehors: ["..######", "..######", "....####", "...###.#", "..###..#", "####....", "###.....", ".#......"],
  loupe: [".####...", "##..##..", "#....#..", "#....#..", "##..##..", ".######.", ".....###", "......##"],
} as const;

export type NomPicto = keyof typeof dessins;

export function Picto({ nom, taille = 16, className }: { nom: NomPicto; taille?: number; className?: string }) {
  const lignes = dessins[nom];
  const largeur = lignes[0].length;
  const marge = (8 - largeur) / 2;
  const d = lignes
    .flatMap((ligne, y) => [...ligne.matchAll(/#+/g)].map((m) => `M${m.index + marge} ${y}h${m[0].length}v1h-${m[0].length}z`))
    .join("");
  return (
    <svg
      viewBox="0 0 8 8"
      width={taille}
      height={taille}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
