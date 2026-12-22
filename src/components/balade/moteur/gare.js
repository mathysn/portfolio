/* La Part-Dieu : le TGV et ses voyageurs. */
import { T, W, H, QY, mob, cx, cur, c, still, ix } from "./etat";
import { hasard, mk, sn, R } from "./dessin";
import { bulle } from "./scenes";
const { sin, floor, round, min, max, abs } = Math;
/* le TGV Duplex : deux motrices, des rames à deux étages, un bogie entre chaque voiture */
let TGV = mk(1, 1).c,
  gare0 = 0,
  gareVu = -9,
  gareQ = 0;
function tgv(n) {
  const M = 50,
    V = 38,
    h = 19,
    L = M * 2 + V * n,
    x = mk(L, h + 3);
  x.clearRect(0, 0, L, h + 3);
  const nez = (u) => (u < 27 ? round(11 * (1 - u / 27) ** 1.7) : 0),
    mot = (o, s) => {
      const r = (a, y, w, q, t) => x.r(s > 0 ? o + a : o + M - a - w, y, w, q, t); // s<0 : nez à droite
      for (let u = 0; u < M; u++) {
        const y = nez(u),
          b = u < 2 ? h - 4 : u < 5 ? h - 2 : h - 1;
        r(u, y, 1, b - y + 1, 0);
        r(u, y + 1, 1, b - y - 1, 3);
        if (y + 1 < 13 && u > 3) r(u, 13, 1, 2, 1);
        if (u >= 2) r(u, b - 2, 1, 2, 2);
      }
      for (let u = 9; u < 18; u++) {
        const y = nez(u);
        r(u, y + 1, 1, u < 11 ? 2 : 4, 0);
      }
      r(2, 12, 3, 1, 0);
      r(21, 6, 3, 6, 0);
      r(22, 7, 1, 4, 2);
      for (let k = 0; k < 5; k++) r(29 + k * 4, 4, 2, 6, 2);
      for (const k of [10, 36]) (r(k, h - 1, 9, 3, 0), r(k + 1, h, 2, 1, 2), r(k + 6, h, 2, 1, 2));
    };
  mot(0, 1);
  mot(L - M, -1);
  for (let i = 0; i < n; i++) {
    const o = M + i * V;
    x.r(o, 0, V, h, 0);
    x.r(o + 1, 1, V - 2, h - 2, 3);
    x.r(o + 1, 13, V - 2, 2, 1);
    x.r(o + 1, h - 3, V - 2, 2, 2);
    for (let k = 0; k < 6; k++) {
      if (k != 2) {
        x.r(o + 2 + k * 6, 3, 4, 3, 0);
        x.r(o + 2 + k * 6, 8, 4, 3, 0);
      }
    }
    x.r(o + 14, 6, 5, 11, 0);
    x.r(o + 15, 7, 3, 9, 1);
  }
  for (let i = 0; i <= n; i++) {
    const o = M + i * V;
    x.r(o - 5, h - 1, 10, 3, 0);
    x.r(o - 4, h, 2, 1, 2);
    x.r(o + 2, h, 2, 1, 2);
  }
  return x.c;
}

/* les voyageurs : des chats, chacun son pelage (f), ses yeux (e), son manteau (c) et son bagage */
const CORPS = [
    "0.......0",
    "00.....00",
    "0f00000f0",
    "0fffffff0",
    "0fefffef0",
    "0fff0fff0",
    ".0000000.",
    ".0ccccc0.",
    "00ccccc00",
    ".0ccccc0.",
    ".0000000.",
  ],
  PAS = [
    [".00...00.", ".00....00"],
    ["...000...", "..00.00.."],
  ];
export const habille = (g) =>
  [0, 1].map((k) => {
    const x = mk(26, 20),
      o = 11,
      h = 6;
    x.clearRect(0, 0, 26, 20);
    const q = (a, b, w, z, t) => x.r(o + a, h + b, w, z, t); // regarde à droite
    q(-1, 9, 2, 1, 0);
    q(-2, 6 - k, 1, 4, 0);
    if (g.b == "valise") {
      q(-9, 7, 6, 6, 0);
      q(-8, 8, 4, 4, g.c == 2 ? 3 : 2);
      q(-7, 8, 1, 4, 0);
      q(-5, 8, 1, 4, 0);
      q(-4, 5, 1, 2, 0);
      q(-3, 6, 1, 1, 0);
      q(-2, 7, 3, 1, 0);
    }
    if (g.b == "sac") {
      q(-3, 6, 4, 6, 0);
      q(-2, 7, 2, 4, g.c == 1 ? 3 : 1);
    }
    [...CORPS, ...PAS[k]]
      .map((l, y) => (g.dos && (y == 4 || y == 5) ? "0fffffff0" : l))
      .forEach((l, y) =>
        [...l].forEach((v, i) => v != "." && q(i, y, 1, 1, v == "0" ? (g.f == 0 && y == 5 && i == 4 ? 2 : 0) : g[v])),
      );
    if (g.b == "chapeau") {
      q(-1, 1, 11, 1, 0);
      q(1, -3, 7, 4, 0);
      q(1, -1, 7, 1, 3);
    }
    if (g.b == "guignol") {
      q(0, -1, 9, 3, 0);
      q(-1, 1, 11, 1, 0);
      q(-2, 2, 2, 4, 0);
      q(3, 7, 3, 1, 3);
    }
    if (g.b == "docteur") {
      q(0, 0, 9, 3, 3);
      q(0, -1, 9, 1, 0);
      q(3, -1, 3, 3, 0);
      q(4, -1, 1, 3, 3);
      q(2, 7, 1, 3, 0);
      q(3, 9, 2, 1, 0);
    }
    if (g.b == "gendarme") {
      q(-2, 0, 13, 2, 0);
      q(0, -2, 9, 2, 0);
      q(4, -1, 1, 2, 3);
    }
    if (g.b == "echarpe") {
      q(1, 6, 7, 1, 1);
      q(1, 7, 2, 4, 1);
    }
    if (g.b == "baguette") {
      for (let i = 0; i < 9; i++) q(6 + i * 0.6, 10 - i, 2, 1, i % 3 ? 3 : 0);
      q(6, 10, 2, 1, 0);
    }
    const z = mk(26, 20);
    z.clearRect(0, 0, 26, 20);
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
    ])
      z.drawImage(x.c, a, b);
    z.globalCompositeOperation = "source-in";
    z.fillStyle = T[3];
    z.fillRect(0, 0, 26, 20);
    z.globalCompositeOperation = "source-over";
    z.drawImage(x.c, 0, 0); // contour clair
    const y = mk(26, 20);
    y.clearRect(0, 0, 26, 20);
    y.translate(26, 0);
    y.scale(-1, 1);
    y.drawImage(z.c, 0, 0);
    return [y.c, z.c];
  });
// à chaque train, de nouveaux voyageurs tirés au sort : pelage, manteau, bagage, sortie, allure
export const BAGAGES = ["valise", "valise", "sac", "chapeau", "echarpe", "baguette", ""],
  CYCLE = 30,
  AVANT = 9;
let gens = [],
  montent = [],
  retard = null,
  train = -1;
function tire() {
  const vus = new Set(),
    un = () => {
      let f, c, b, k;
      do {
        f = hasard(4);
        do c = hasard(4);
        while (c == f);
        b = BAGAGES[hasard(7)];
        k = [f, c, b].join();
      } while (vus.has(k));
      vus.add(k);
      return { im: habille({ f, e: f < 2 ? 3 : 0, c, b }), s: hasard(2), v: Math.random(), d: Math.random() };
    };
  const D = mob ? 1 : W > 300 ? 4 : 3,
    places = [...Array(D * 2).keys()].sort(() => Math.random() - 0.5).slice(0, mob ? 2 : 4 + hasard(3));
  gens = [...Array(8)].map(un);
  montent = places.map((q) => ({ ...un(), porte: q % D, cote: q < D ? -1 : 1 }));
  const g = un();
  retard = Math.random() < 1 / 6 ? g : null;
  if (!retard) tire.reserve = g;
}
/* q : secondes depuis l'entrée en gare. Avant 0 les voyageurs montent sur le quai, 4 à 6 on descend, 6,5 à 9 on monte,
   10,4 les portes se ferment, 11 départ. Un train sur six a son retardataire (un clic sur le quai le fait venir). */
function voyageurs(a, stop, q, t) {
  const y = QY + (mob ? 19 : 21),
    n = mob ? 1 : W > 300 ? 4 : 3,
    m = mob ? 8 : 14,
    sort = mob ? [a + m + 3, a + W - m - 17] : [a + m + 16, a + W - m - 30];
  R(a + m, y, W - 2 * m, 6, 0);
  R(a + m, y + 1, W - 2 * m, 4, 3);
  for (let i = a + m + 2; i < a + W - m; i += 6) if (i > -4 && i < W) R(i, y + 4, 3, 1, 2);
  for (const s of sort) R(s, y + 1, 14, 3, 0); // le quai et ses deux escaliers
  const portes = [...Array(n)].map((_, i) => stop + 50 + i * 38 + 15);
  if (q > 3.7 && q < 10.4) for (const d of portes) R(d, y - 13, 3, 10, 0);
  // x : bord gauche du corps, d : sens, bas : descendu dans l'escalier, haut : sur la marche du train, o : ouverture (1 visible, 0 rentré)
  const chat = (g, x, d, marche, bas = 0, haut = 0, o = 1, vite = 7) => {
    const X = sn(x) - (d < 0 ? 6 : 11);
    if (X < -26 || X > W || bas > 17 || o <= 0) return;
    c.save();
    c.beginPath();
    c.rect(sn(x + 4.5 - 15 * o), 0, sn(30 * o), y + 3);
    c.clip();
    c.drawImage(
      g.im[marche && !still ? floor(t * vite + g.v * 9) & 1 : 0][d < 0 ? 0 : 1],
      X,
      y - 16 + sn(bas) - sn(haut * 4),
    );
    c.restore();
  };
  // ceux qui montent
  montent.forEach((g, i) => {
    const d = portes[g.porte] - 3,
      place = d + g.cote * (14 + g.v * 5),
      e = sort[abs(place - sort[0]) < abs(place - sort[1]) ? 0 : 1] + 3,
      L = place - e,
      la = -3.5 + g.d * 5.5,
      t0 = max(-AVANT, la - abs(L) / 22 - 1.2),
      v = abs(L) / (la - t0 - 1.2),
      tb = 6.5 + (g.cote > 0 ? 0.6 : 0) + g.d * 0.3,
      w = abs(place - d) / 20;
    if (q < t0) return;
    if (q < t0 + 1.2) chat(g, e, L, true, 17 * (1 - (q - t0) / 1.2));
    else if (q < la) chat(g, e + (L < 0 ? -1 : 1) * v * (q - t0 - 1.2), L, true);
    else if (q < tb) chat(g, place, q < 3.4 ? -1 : -g.cote, false);
    else if (q < tb + w) chat(g, place - g.cote * 20 * (q - tb), -g.cote, true);
    else {
      const k = (q - tb - w) / 0.4;
      if (k < 1) chat(g, d, -g.cote, true, 0, min(1, k * 2), min(1, 2 - k * 2));
    }
  });
  // ceux qui descendent
  for (let i = 0; i < (mob ? 4 : n * 2); i++) {
    const g = gens[i],
      d = portes[i % n] - 3,
      t0 = q - 4 - floor(i / n) * (mob ? 0.95 : 1.15) - (i % n) * 0.2 - g.d * 0.5;
    if (t0 < 0) continue;
    const s = mob ? g.s : abs((i % n) - (n - 1) / 2) < 1 ? g.s : i % n < n / 2 ? 0 : 1,
      e = sort[s] + 3,
      L = abs(e - d),
      x0 = max(0, t0 - 0.7) * (mob ? 11 : 18 + g.v * 8);
    chat(
      g,
      d + (e < d ? -1 : 1) * min(x0, L),
      e - d,
      t0 > 0.7,
      max(0, x0 - L) * 0.8,
      1 - min(1, t0 / 0.4),
      min(1, t0 / 0.25),
    );
  }
  // le retardataire : il court, le train part, il reste là, puis il repart
  if (retard && q > 8.7) {
    const g = retard,
      e = sort[0] + 3,
      fin = mob ? a + W * 0.62 : a + W * 0.66,
      v = mob ? 26 : max(54, W * 0.16),
      k = q - 8.7,
      arr = 0.6 + (fin - e) / v,
      x = min(fin, e + max(0, k - 0.6) * v),
      b = sort[1] + 3;
    if (k < arr) {
      chat(g, x, 1, true, 17 * max(0, 1 - k / 0.6), 0, 1, 14);
      if (q < 10.6 && k > 0.6) bulle(x, y, "!");
    } else if (k < arr + 3) {
      const z = k - arr;
      chat(g, fin, 1, z < 0.9, 0, z < 0.9 ? abs(sin(z * 10)) * 0.9 : 0, 1, 10);
      bulle(fin, y, z < 1 ? "!" : "...");
    } else {
      const z = (k - arr - 3) * (mob ? 16 : max(30, W * 0.09));
      chat(g, min(b, fin + z), 1, true, max(0, z - (b - fin)) * 0.7);
    }
  }
  for (const s of sort) {
    const h = 8;
    R(s - 1, y + 3 - h, 1, h + 1, 0);
    R(s + 14, y + 3 - h, 1, h + 1, 0);
    R(s - 1, y + 3 - h, 16, 1, 0);
  }
}

export function gare(t, pr) {
  if (t - gareVu > 1) gare0 = t + (cur == ix("partdieu") ? 4.5 : 0); // en visite on voit le quai se remplir, de passage le train arrive tout de suite
  if (ix("partdieu") >= 0 && abs(pr - ix("partdieu")) < 1) {
    const a = ix("partdieu") * W - cx,
      L = TGV.width,
      y = QY + (mob ? 1 : 3) - 1,
      brut = still ? 5.6 : t - gare0,
      no = floor((brut + AVANT) / CYCLE),
      q = brut - no * CYCLE;
    gareVu = t;
    if (train != no + gare0 * 1e3) {
      train = no + gare0 * 1e3;
      tire();
    }
    gareQ = q; // entre en gare, s'arrête, repart
    const stop = a + round((W - L) * (mob ? 0.5 : 0.46)),
      X = q < 3.4 ? stop - (stop - a + L) * (1 - q / 3.4) ** 2 : q < 11 ? stop : stop + (W + L) * ((q - 11) / 6) ** 2.2;
    c.save();
    c.beginPath();
    c.rect(a + 4, 0, W - 8, H);
    c.clip();
    if (q >= 0 && X > a - L && X < a + W) c.drawImage(TGV, sn(X), y);
    voyageurs(a, stop, q, t);
    c.restore();
    for (const s of [0, 1]) {
      const w = mob ? 8 : 14,
        x = s ? a + W - w : a;
      R(x, y - 7, w, 30, 0);
      R(x + 1, y - 5, w - 2, 27, 2);
      R(x + 1, y - 6, w - 2, 1, 3);
      for (let k = 0; k < 6; k++) R(x + 1, y - 1 + k * 4, w - 2, 1, 1);
      for (let k = 0; k < 6; k++) R(x + (k % 2 ? 4 : mob ? 6 : 9), y - 4 + k * 4, 1, 3, 1);
    }
  }
}
export const monterTGV = () => {
  TGV = tgv(mob ? 1 : W > 300 ? 4 : 3);
};
/* Un clic sur le quai fait venir le retardataire, tant que les portes ne sont pas fermées. */
export const appelerRetardataire = () => {
  if (gareQ < 8.6 && !retard) retard = tire.reserve;
};
