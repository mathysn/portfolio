import type { Project } from "./projects";

/**
 * Les lieux de la balade, dans l'ordre du trajet.
 * - `nuit` : 0 = jour, 1 = nuit (la lumière passe de l'un à l'autre entre deux lieux). `aube` : petit matin.
 * - `eau` : le bas du lieu est une rivière ou un lac.
 * - `reserve` : le lieu n'apparaît que s'il accueille un projet.
 * Le premier et le dernier (accueil et contact) ne prennent pas de projet.
 * Le dessin de chaque lieu est dans `components/balade/moteur/decor.js`, son animation dans `scenes.js`.
 */
export const lieux = [
  { cle: "quais", nom: "Quais de Saône", nuit: 0, eau: true },
  { cle: "vieux", nom: "Vieux Lyon", nuit: 0 },
  { cle: "hoteldieu", nom: "Grand Hôtel-Dieu", nuit: 0, eau: true, reserve: true },
  { cle: "bellecour", nom: "Place Bellecour", nuit: 0 },
  { cle: "parc", nom: "Parc de la Tête d'Or", nuit: 0, eau: true },
  { cle: "barbe", nom: "Île Barbe", nuit: 0.08, eau: true, reserve: true },
  { cle: "croix", nom: "La Croix-Rousse", nuit: 0.35 },
  { cle: "opera", nom: "Opéra de Lyon", nuit: 1, reserve: true },
  { cle: "terreaux", nom: "Place des Terreaux", nuit: 1 },
  { cle: "theatre", nom: "Théâtre antique", nuit: 1 },
  { cle: "gratteciel", nom: "Les Gratte-Ciel", nuit: 1, reserve: true },
  { cle: "partdieu", nom: "La Part-Dieu", nuit: 0, aube: true },
  { cle: "halle", nom: "Halle Tony Garnier", nuit: 0, aube: true, reserve: true },
  { cle: "confluence", nom: "La Confluence", nuit: 0, aube: true, eau: true },
] as const satisfies readonly Lieu[];

type Lieu = { cle: string; nom: string; nuit: number; eau?: boolean; aube?: boolean; reserve?: boolean };
export type CleLieu = (typeof lieux)[number]["cle"];

/** Les lieux qui peuvent accueillir un projet : tous sauf l'accueil et le contact. */
export const lieuxDeProjet = lieux.slice(1, -1).map((l) => l.cle) as [CleLieu, ...CleLieu[]];

/** Un projet tel que la balade l'affiche. */
export type ProjetEnBalade = {
  slug: string;
  titre: string;
  texte: string;
  contexte?: string;
  chiffres: { valeur: string; libelle: string }[];
  captures: string[];
};

/** Un arrêt de la balade. `cote` : de quel côté se place le panneau, en alternance (0 à gauche, 1 à droite). */
export type Etape = Pick<Lieu, "nom" | "nuit" | "eau" | "aube"> & {
  cle: CleLieu;
  id: string;
  projet?: ProjetEnBalade;
  cote?: 0 | 1;
};

/**
 * Donne un lieu à chaque projet : celui de sa fiche (`balade.lieu`), sinon le premier lieu libre,
 * en gardant les lieux en réserve pour la fin. Au-delà de 12 projets, les plus anciens n'ont pas de lieu.
 */
export function attribuerLieux(projects: Project[]): Map<string, CleLieu> {
  const pris = new Map<CleLieu, string>();
  for (const { slug, balade } of projects) {
    if (!balade.lieu) continue;
    const autre = pris.get(balade.lieu);
    if (autre) throw new Error(`Les projets « ${autre} » et « ${slug} » ont le même lieu : ${balade.lieu}.`);
    pris.set(balade.lieu, slug);
  }

  const ordre = [...lieux.slice(1, -1)].sort((a, b) => Number("reserve" in a) - Number("reserve" in b));
  const libres = ordre.map((l) => l.cle).filter((cle) => !pris.has(cle));
  for (const { slug, balade } of projects) {
    const lieu = balade.lieu ? undefined : libres.shift();
    if (lieu) pris.set(lieu, slug);
  }
  return new Map([...pris].map(([lieu, slug]) => [slug, lieu]));
}

/** Les arrêts de l'accueil : les lieux utiles, chacun avec son projet s'il en a un. */
export function composerBalade(projects: Project[]): Etape[] {
  const lieuDe = attribuerLieux(projects);
  let rang = 0;

  return lieux.flatMap((lieu: Lieu & { cle: CleLieu }, i): Etape[] => {
    const project = projects.find((p) => lieuDe.get(p.slug) === lieu.cle);
    if (lieu.reserve && !project) return [];
    const { cle, nom, nuit, eau, aube } = lieu;
    const id = i === 0 ? "accueil" : i === lieux.length - 1 ? "contact" : (project?.slug ?? cle);
    if (!project) return [{ cle, nom, nuit, eau, aube, id }];

    const { texte, contexte, chiffres, captures } = project.balade;
    return [
      {
        cle,
        nom,
        nuit,
        eau,
        aube,
        id,
        cote: rang++ % 2 === 0 ? 0 : 1,
        projet: {
          slug: project.slug,
          titre: project.title,
          texte: texte ?? project.summary,
          contexte,
          chiffres,
          captures: captures.length > 0 ? captures : project.cover ? [project.cover] : [],
        },
      },
    ];
  });
}

/** Un lieu par sa clé. */
export function lieuNomme(cle: CleLieu) {
  const lieu: Lieu = lieux.find((l) => l.cle === cle) ?? lieux[0];
  return { ...lieu, cle };
}

/** Le lieu d'un projet, pour son étude de cas. Un projet sans place dans la balade s'installe sur les quais. */
export function lieuDuProjet(projects: Project[], slug: string) {
  const cle = attribuerLieux(projects).get(slug);
  return { ...lieuNomme(cle ?? "quais"), dansLaBalade: cle !== undefined };
}
