/* L'état partagé par tous les modules du moteur. Les autres fichiers le lisent directement (imports vivants)
   et le changent seulement par `regler` et `calque`. Il n'y a jamais qu'un seul dessin animé par page. */

/* Les quatre verts, du plus sombre (0) au plus clair (3), et les mêmes en RVB. */
export const T = ["#10271d", "#37754a", "#93bf5b", "#dceda4"];
export const TR = T.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));

/* Taille du dessin en pixels « du jeu » (W x H). P : pixels CSS par pixel du jeu. K : précision du calque des
   personnages. QY : ligne du sol. RY : ligne d'eau. mob : mise en page téléphone. cx : bord gauche visible. */
export let W = 0,
  H = 0,
  P = 4,
  K = 4,
  QY = 0,
  RY = 0,
  mob = false,
  cx = 0;

/* Les lieux, dans l'ordre. cur : lieu affiché. WAT : zones d'eau. AUBE : premier lieu au petit matin. */
export let SC = [],
  N = 0,
  cur = 0,
  WAT = [],
  AUBE = 99;

/* OB : ce qui couvre le décor dans chaque lieu (panneaux, captures). NV : la barre du bas. */
export let OB = [],
  NV = { x: 0, y: 999 };

/* stages : les captures de projets. str_ : la rue dessinée. still : l'utilisateur préfère moins d'animations. */
export let stages = [],
  str_ = null,
  still = false,
  enRoute = false;

/* Les toiles : cv/fd = décor, vv/vx = personnages, kc/kx = le chat. */
export let cv, fd, vv, vx, kc, kx;

/* c : calque en cours. fin : vrai sur celui des personnages, placé au pixel d'écran près. */
export let c = null,
  fin = false;

export function calque(contexte, precis) {
  c = contexte;
  fin = precis;
}

/** Change une ou plusieurs valeurs : regler({ cx: 12 }). */
export function regler(o) {
  if ("W" in o) W = o.W;
  if ("H" in o) H = o.H;
  if ("P" in o) P = o.P;
  if ("K" in o) K = o.K;
  if ("QY" in o) QY = o.QY;
  if ("RY" in o) RY = o.RY;
  if ("mob" in o) mob = o.mob;
  if ("cx" in o) cx = o.cx;
  if ("cur" in o) cur = o.cur;
  if ("OB" in o) OB = o.OB;
  if ("NV" in o) NV = o.NV;
  if ("stages" in o) stages = o.stages;
  if ("str_" in o) str_ = o.str_;
  if ("still" in o) still = o.still;
  if ("enRoute" in o) enRoute = o.enRoute;
}

export function poserToiles(decor, personnages, chat) {
  cv = decor;
  fd = decor.getContext("2d");
  vv = personnages;
  vx = personnages.getContext("2d");
  kc = chat;
  kx = chat?.getContext("2d");
  calque(fd, false);
}

/** Chaque lieu : {k, nom, nuit, eau, aube, cote, p}, avec p le projet affiché s'il y en a un. */
export function poserLieux(lieux) {
  const aube = lieux.findIndex((s) => s.aube);
  SC = lieux;
  N = lieux.length;
  WAT = lieux.map((s, i) => (s.eau ? [i, i + 1, s.k] : 0)).filter(Boolean);
  AUBE = aube < 0 ? 99 : aube;
  OB = lieux.map(() => []);
  NV = { x: 0, y: 999 };
  stages = [];
}

export const ix = (k) => SC.findIndex((s) => s.k == k);

export const night = (p) => (SC[Math.max(0, Math.min(N - 1, Math.floor(p + 0.5)))].nuit > 0.5 ? 1 : 0);

/* Part de nuit à la position p, de 0 à 1. */
export const glow = (p) => {
  const i = Math.max(0, Math.min(N - 2, Math.floor(p)));
  const a = SC[i].nuit;
  const b = SC[Math.min(N - 1, i + 1)].nuit;
  const x = Math.max(0, Math.min(1, (p - i - 0.12) / 0.76));
  return a + (b - a) * x * x * (3 - 2 * x);
};

/* Hauteur libre au-dessus du sol entre x0 et x1. */
export const haut = (i, x0, x1) =>
  Math.min(QY, ...(OB[i] || []).filter((o) => o.x < x1 && o.x + o.w > x0).map((o) => QY - o.y - o.h));
