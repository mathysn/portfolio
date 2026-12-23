/* ---------- petites scènes : une boucle calme, un événement rare, un clic ---------- */
import { TR, W, H, QY, RY, mob, cx, cur, c, still, SC, N, OB, NV, stages, str_, ix, haut } from "./etat";
import { bay, rnd, hasard, mk, spr, sn, R, D } from "./dessin";
import { ST, wheel, statue } from "./decor";
import { habille, BAGAGES } from "./gare";
const { sin, cos, floor, round, min, max, abs, PI, hypot, sqrt } = Math;
/* SCENES[k](a, t, passe, libre, s, e, dt) : a = bord gauche du lieu à l'écran, passe 0 = sur le décor, 1 = personnages,
   libre = pas de projet dans le lieu (toujours vrai sur téléphone), e = secondes depuis l'événement ou -1.
   Règle : un personnage entre et sort par un bord ou par une porte. Ce qui peut être interrompu par un clic garde sa
   position dans s.u et avance avec dt, il n'est jamais recalculé depuis l'horloge. */
const SCENES = {},
  CLICS = {},
  S = {};
const SIGNES = {
  "!": ["....00....", "....00....", "....00....", "..........", "....00...."],
  "...": ["..........", "..........", ".00.00.00.", ".00.00.00.", ".........."],
  note: ["....0000..", "....0..0..", "....0..0..", "..000.000.", "..000.000."],
  coeur: [".00...00..", "0000.0000.", ".0000000..", "...000....", "....0....."],
  "?": ["...000....", ".....00...", "....00....", "..........", "....00...."],
  zz: ["0000......", "..0..000..", ".0.....0..", "0000..0...", ".....000.."],
  poisson: ["..000...0.", ".0.000.00.", "000000000.", ".00000.00.", "..000...0."],
  plus: ["....00....", "....00....", "..000000..", "....00....", "....00...."],
};
const couvert = (X, Y, bord) => {
  const i = max(0, min(N - 1, round(cx / W)));
  return [i - 1, i, i + 1].some((j) =>
    (OB[j] || []).some((o) => {
      const L = j * W - cx + o.x;
      return X + 12 > L && X < L + o.w && Y < o.y + (bord ? o.masque : o.h - 2) && Y + 9 > o.y;
    }),
  );
};
export function bulle(x, y, m) {
  let X = sn(x) - 1,
    Y = sn(y) - 29;
  const q = !couvert(X, Y); // sous un panneau, la bulle se met à côté de la tête
  if (!q) {
    X += 10;
    Y += 11;
    if (couvert(X, Y, 1)) return;
  }
  R(X, Y, 12, 9, 0);
  R(X + 1, Y + 1, 10, 7, 3);
  if (q) {
    R(X + 4, Y + 9, 3, 1, 0);
    R(X + 5, Y + 8, 1, 1, 3);
    R(X + 5, Y + 10, 1, 1, 0);
  }
  SIGNES[m].forEach((l, j) => [...l].forEach((v, i) => v == "0" && R(X + 1 + i, Y + 2 + j, 1, 1, 0)));
}
const auHasard = (o = {}) => {
  const f = o.f ?? hasard(4);
  let c;
  do c = hasard(4);
  while (c == f);
  const g = { f, e: f < 2 ? 3 : 0, c, b: BAGAGES[hasard(7)], ...o };
  return { q: g, im: habille(g), v: Math.random(), d: Math.random() };
};
const deDos = (g) => ({ ...g, im: (g.dos ??= habille({ ...g.q, dos: 1 })) }); // le même chat, vu de dos
const acteur = (s, n, o) => (s.g[n] ??= auHasard(o));
// x : milieu du corps, y : sous les pattes, d : sens, m : marche
export function pion(g, x, y, d, m, t, p = {}) {
  const X = sn(x - 4.5) - (d < 0 ? 6 : 11),
    o = p.o ?? 1;
  if (X < -26 || X > W || o <= 0) return;
  const im = g.im[m && !still ? floor(t * (p.v || 7) + g.v * 9) & 1 : 0][d < 0 ? 0 : 1],
    h = p.assis ? 17 : 20,
    Y = sn(y) - (p.assis ? 16 : 18);
  if (o < 1 || p.sol != null) {
    c.save();
    c.beginPath();
    c.rect(sn(x - 15 * o), 0, sn(30 * o), p.sol != null ? sn(p.sol) : H);
    c.clip();
    c.drawImage(im, 0, 0, 26, h, X, Y, 26, h);
    c.restore();
  } else c.drawImage(im, 0, 0, 26, h, X, Y, 26, h);
}
// avance un objet {x} vers une cible sans dépasser v pixels par seconde, vrai une fois arrivé
const vers = (o, x, v, dt) => {
  const d = x - o.x,
    q = min(abs(d), v * dt);
  o.x += d < 0 ? -q : q;
  return abs(d) <= v * dt + 0.001;
};
const doux = (e, dur, k = 2.5) => (e < 0 ? 0 : max(0, min(1, e * k, (dur - e) * k))); // monte et redescend sans à-coup
const MINI = ["f...f", "fffff", "fefef", "fffff", ".ccc.", ".ccc.", ".0.0."],
  petit = (o) => {
    const f = o?.f ?? hasard(4);
    let q;
    do q = hasard(4);
    while (q == f);
    return spr(MINI, { f: f, e: f < 2 ? 3 : 0, c: o?.c ?? q, 0: 0 }, o?.bord ?? (f == 3 ? 0 : 3));
  };
const mini = (s, n, x, y, d = 1, o) => {
  const im = (s.m[n] ??= petit(o));
  c.drawImage(d < 0 ? im.flip : im, sn(x) - 3, sn(y) - 8);
};
const nouvelle = (t) => ({ t0: t, vu: t, ev: null, dur: 8, pro: t + 9, g: [], m: [], u: {}, r: 0 });
function lance(k, t) {
  const s = S[k];
  if (s && s.ev == null && !still) {
    s.ev = t;
    s.r = Math.random();
  }
}
const finir = (s, t) => {
  s.ev = null;
  s.pro = t + 15;
};
export function scenes(t, pr, passe) {
  for (const k in SCENES) {
    const i = ix(k);
    if (i < 0 || abs(pr - i) >= 1) continue;
    let s = S[k];
    if (passe) {
      if (!s || t - s.vu > 1.5) s = S[k] = nouvelle(t);
      s.dt = min(0.1, t - s.vu);
      s.vu = t;
      if (s.ev != null && t - s.ev > s.dur) finir(s, t);
      if (s.ev == null && t > s.pro) {
        s.pro = t + 15;
        if (Math.random() < 0.22) lance(k, t);
      }
    } else if (!s) continue;
    const a = i * W - cx;
    c.save();
    c.beginPath();
    c.rect(max(0, a), 0, min(W, a + W) - max(0, a), H);
    c.clip();
    SCENES[k](a, t, passe, mob || !SC[i].p, s, s.ev == null ? -1 : max(0, t - s.ev), passe ? s.dt : 0, i);
    c.restore();
  }
}
export const clicScene = (x, y) => {
  if (still) return;
  const k = SC[cur].k,
    t = performance.now() / 1000,
    a = cur * W;
  if (CLICS[k]) {
    CLICS[k](x - a, y, t, S[k]);
  } else if (SCENES[k] && y > QY - 20) lance(k, t);
};
const va = (q, a, b) => max(0, min(1, (q - a) / (b - a))); // avancement de 0 à 1 entre deux instants
// promeneurs tranquilles, quand un écran de projet occupe le décor
function promeneurs(a, t, s, n) {
  for (let i = 0; i < n; i++) {
    const g = acteur(s, "p" + i),
      T0 = (W + 30) / (mob ? 9 + g.d * 4 : 13 + g.d * 6),
      u = ((t + (g.v + i / n) * T0) % T0) / T0,
      d = i % 2 ? 1 : -1;
    pion(g, a + (d > 0 ? u : 1 - u) * (W + 30) - 15, QY + 12 + i * 5, d, true, t, { v: 4.5 });
  }
}

/* Terreaux : la foule de dos, la façade éclairée, un chat géant de temps en temps */
const MCHAT = [
  "00..........00",
  "000........000",
  "0000......0000",
  "00000....00000",
  "00000000000000",
  "00000000000000",
  "00ee000000ee00",
  "00ee000000ee00",
  "00000000000000",
  "000000ee000000",
  "0000.0000.0000",
  "0000..00..0000",
  "0000......0000",
  "0000......0000",
];
const MOTIFS = [
  (i, j, u) => {
    const v = sin(i * 0.11 + u * 2) + sin(j * 0.17 - u * 1.6);
    return v > 0.8 ? 3 : v > -0.1 ? 2 : 0;
  },
  (i, j, u, w, h) => {
    const v = (((hypot(i - w / 2, (j + 8) * 1.1) - u * 16) % 22) + 22) % 22;
    return v < 6 ? 3 : v < 12 ? 2 : 0;
  },
  (i, j, u) => {
    const v = (floor(i / 11) + floor(j / 9) + floor(u * 1.6)) % 3;
    return v == 0 ? 3 : v == 1 ? 2 : 0;
  },
  (i, j, u, w, h) => {
    const k = floor(i / 7),
      y = (rnd(k) * h + u * (12 + rnd(k * 3) * 16)) % h;
    return abs(i - k * 7 - 3) + abs(j - y) < 3.2 ? 3 : bay(i, j) < (j / h) * 0.7 ? 2 : 0;
  },
  (i, j, u, w, h) => {
    const f = h - 14 - 9 * sin(i * 0.21 + u * 3) - 6 * sin(i * 0.53 - u * 5);
    return j > f + 12 ? 3 : j > f ? 2 : 0;
  },
];
let facadeT = null;
// le même chat géant projeté dans le ciel, quand un projet occupe la façade
function signal(a, t, s, e, i) {
  const b = OB[i]?.at(-1);
  if (!b || e < 0) return;
  const y = max(33, b.y / 2 + 7),
    X = a + b.x + b.w * (b.x > W / 2 ? 0.68 : 0.32),
    q = min(va(e, 0.1, 0.8), 1 - va(e, 6.2, 7)),
    f = min(q * 1.6, 1) * (sin(t * 31) > 0.96 ? 0.8 : 1);
  for (let j = y + 16; j < b.y - 1; j++) {
    const w = 4 + (b.y - j) * 0.42;
    for (let k = -w; k < w; k++) if (bay(floor(X + k), j) < 0.42 * f) R(X + k, j, 1, 1, 2);
  }
  for (let j = -18; j <= 18; j++)
    for (let k = -18; k <= 18; k++) {
      const d = hypot(j, k);
      if (d < 18 && bay(floor(X + k), floor(y + j)) < f) R(X + k, y + j, 1, 1, d > 16.5 ? 2 : 3);
    }
  if (q > 0.55)
    MCHAT.forEach((l, j) =>
      [...l].forEach(
        (v, k) =>
          (v == "0" || (v == "e" && e % 2.2 < 0.18)) && R(X - 12 + (k * 24) / 14, y - 12 + (j * 24) / 14, 2, 2, 0),
      ),
    );
}
SCENES.terreaux = (a, t, passe, libre, s, e, dt, no) => {
  s.dur = 7;
  if (!passe) {
    if (!libre) {
      signal(a, t, s, e, no);
      return;
    }
    const w = mob ? 120 : 176,
      h = mob ? 62 : 70,
      X = round(W * 0.5 + (mob ? 0 : 30) - w / 2),
      Y = QY - h;
    if (facadeT?.src != str_) {
      const d = str_.getImageData(ix("terreaux") * W + X, Y, w, h).data,
        m = new Uint8Array(w * h),
        n = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const v = d[i * 4];
        m[i] = v == TR[1][0] ? 1 : 0;
        n[i] = 1;
      }
      facadeT = { src: str_, m, x: mk(w, h) };
    }
    const F = facadeT,
      im = F.x.createImageData(w, h),
      u = t - s.t0 + (s.u.saut || 0),
      k = floor(u / 7),
      f = va(u % 7, 0, 0.9),
      M = MOTIFS[k % 5],
      A = MOTIFS[(k + 4) % 5],
      geant = e >= 0 ? min(va(e, 0, 0.6), 1 - va(e, 6.2, 7)) : 0,
      cel = max(2, min(4, floor((min(h, haut(no, W * 0.3, W * 0.7)) - 1) / 14))),
      ox = w / 2 - 7 * cel,
      oy = min(4 + (4 - cel) * 18, h - 14 * cel);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const o = j * w + i,
          b = bay(i, j);
        let v = 0;
        if (geant > b) {
          const gx = floor((i - ox) / cel),
            gy = floor((j - oy) / cel),
            q = MCHAT[gy]?.[gx];
          v = q == "0" ? 3 : q == "e" ? (e % 2.2 < 0.18 && gy < 8 ? 3 : -1) : F.m[o] ? -1 : 0;
        } else if (F.m[o]) v = (f > b ? M : A)(i, j, u, w, h);
        if (v) {
          im.data.set(TR[v < 0 ? 0 : v], o * 4);
          im.data[o * 4 + 3] = 255;
        }
      }
    F.x.putImageData(im, 0, 0);
    c.drawImage(F.x.c, a + X, Y);
    return;
  }
  const env = doux(e, 7);
  const n = mob ? 5 : 10;
  for (let i = 0; i < n; i++) {
    const g = acteur(s, i, { dos: 1, b: i % 3 ? "" : "sac" }),
      x = a + W * (mob ? 0.1 + i * 0.2 : 0.09 + i * 0.088) + (g.d - 0.5) * 10,
      y = QY + 13 + ((i * 7) % 3) * 4,
      saut = abs(sin(t * 6 + g.v * 9)) * 4 * env + max(0, sin(t * 1.3 + g.v * 9) - 0.8) * 5 * (1 - env);
    pion(g, x, y - saut, i % 2 ? 1 : -1, false, t);
    if (i % 4 == 1) {
      R(x + 5, y - 19 - saut, 1, 6, 0);
      R(x + 4, y - 23 - saut, 6, 5, 0);
      R(x + 5, y - 22 - saut, 4, 3, 3);
      if ((t + g.v * 5) % 4 < 0.12)
        for (const [q, z] of [
          [0, -3],
          [0, 3],
          [-3, 0],
          [3, 0],
          [0, 0],
        ])
          R(x + 6 + q, y - 21 - saut + z, 2, 2, 3);
    }
    if (i % 5 == 2) mini(s, "e" + i, x, y - 12 - saut);
  }
};
CLICS.terreaux = (x, y, t, s) => {
  if (y > QY) lance("terreaux", t);
  else if (s) {
    const u = t - s.t0 + (s.u.saut || 0);
    s.u.saut = (s.u.saut || 0) + 7 - (u % 7);
  }
}; // façade : motif suivant, foule : le chat géant

/* Croix-Rousse : la montée, le souffle court, la pelote qui s'échappe */
function pelote(x, y, r) {
  x = sn(x);
  y = sn(y);
  ell_(x, y - r, r, 0);
  ell_(x, y - r, r - 1, 3);
  const k = floor(x / 3) & 3;
  for (let i = -r + 2; i < r - 1; i++) {
    R(x + i, y - r + round((k & 1 ? i : -i) * 0.6), 1, 1, 1);
    R(x + i + 1, y - r + round((k & 2 ? -i : i) * 0.6) - 1, 1, 1, 2);
  }
}
const ell_ = (x, y, r, t) => {
  for (let j = -r; j <= r; j++) {
    const q = round(sqrt(r * r - j * j + r * 0.6));
    R(x - q, y + j, q * 2 + 1, 1, t);
  }
};
// chacun arrive par la rue, monte, souffle à mi-pente, repart et disparaît en haut
SCENES.croix = (a, t, passe, libre, s, e, dt) => {
  if (!passe) return;
  const C = round(W * 0.5),
    h = mob ? 56 : 74,
    n = mob ? 2 : 3;
  s.dur = libre ? 9 : (W + 60) / 62 + 1.6;
  if (libre)
    for (let i = 0; i < n; i++) {
      const l = (s.u["m" + i] ??= { q: [mob ? 9 : 14, 3, -6][i], g: auHasard({ b: ["sac", "valise", ""][i] }) }),
        cote = i & 1 ? 1 : -1,
        pied = C + (i - 1 || -0.6) * (mob ? 7 : 11),
        TA = (W / 2 + 20) / (mob ? 16 : 30),
        mi = 0.42 + i * 0.06,
        q = (l.q += dt),
        m1 = TA + 7,
        m2 = m1 + 4.5,
        m3 = m2 + 7;
      if (q < 0) continue;
      if (q > m3 + 2 + i) {
        l.q = -1;
        l.g = auHasard({ b: ["sac", "valise", ""][i] });
        continue;
      }
      if (q < TA) {
        const k = q / TA,
          x0 = cote > 0 ? W + 15 : -15;
        pion(l.g, a + x0 + (pied - x0) * k, QY + 12 - 12 * va(k, 0.85, 1), pied - x0, true, t, { v: 6 });
        continue;
      }
      const u = q < m1 ? ((q - TA) / 7) * mi : q < m2 ? mi : mi + ((q - m2) / 7) * (1 - mi);
      if (u >= 1) continue;
      const x = a + C + (pied - C) * (1 - u * 0.62),
        y = QY - u * h;
      if (q > m1 && q < m2) {
        pion(l.g, x, y + (sin(t * 7) > 0 ? 0.6 : 0), 1, false, t);
        if (q > m1 + 0.6 && q < m2 - 0.6) bulle(x, y, "...");
      } else pion(deDos(l.g), x, y, i % 2 ? 1 : -1, true, t, { v: 4, o: 1 - va(u, 0.93, 1) });
    }
  else promeneurs(a, t, s, 2);
  if (e >= 0) {
    const g = acteur(s, "c", { b: "echarpe" }),
      sol = QY + 15,
      chute = 2.6,
      sq = (v) => (v < 0 ? 0 : v);
    const bas = libre
      ? (u) =>
          u < chute
            ? [
                a + C + sin(u * 3) * 4,
                QY -
                  h * (1 - u / chute) -
                  abs(sin(u * 9)) * 6 * sq(1 - (u / chute) * 0.5) * min(1, u * 3) +
                  15 * va(u, chute - 0.4, chute),
              ]
            : [
                a + C + sin(chute * 3) * 4 - (u - chute) * (mob ? 26 : 58),
                sol - abs(sin((u - chute) * 6)) * sq(5 - (u - chute) * 3),
              ]
      : (u) => [a - 12 + u * 62, sol + 2 - abs(sin(u * 5)) * sq(16 - u * 2.6)];
    const [x, y] = bas(e);
    let px = null;
    for (let k = 0; k < 26; k++) {
      const v = e - k * 0.09;
      if (v < 0) break;
      const [X, Y] = bas(v),
        z = libre && v < chute ? 0 : sin(X * 0.4) * 1.5;
      if (px)
        for (let q = 0; q < 1; q += 0.2)
          R(px[0] + (X - px[0]) * q, px[1] + (Y + z - px[1]) * q - 1, 1, 1, k > 18 && k & 1 ? 2 : 0);
      px = [X, Y + z];
    }
    if (e > 0.15 || !libre) pelote(x, y, mob ? 4 : 5);
    const v = e - (libre ? 1 : 0.75);
    if (v > 0) {
      const [X] = bas(v),
        Y = libre ? QY - h * sq(1 - v / chute) + 15 * va(v, chute - 0.4, chute) : sol + 2;
      pion(g, X, Y, libre ? -1 : 1, true, t, { v: 13, o: libre ? va(v, 0, 0.35) : 1 });
      if (v < 1.6 || (v > 3 && v < 5)) bulle(X, Y, "!");
    }
  }
};
CLICS.croix = (x, y, t) => {
  if (y > QY - (mob ? 56 : 74)) lance("croix", t);
};

/* Vieux Lyon : le bouchon et son serveur, Guignol à la fenêtre, la traboule */
const tableau = (x, y) => {
  for (let j = 0; j < 7; j++) {
    const w = 16 - abs(j - 7) * -0 - [10, 6, 4, 2, 1, 0, 0][j];
    R(x - w, y - 34 + j, w * 2, 1, j == 6 ? 0 : 3);
    for (let i = -w; i < w; i++) if (floor((i + 32) / 5) & 1 && j < 6) R(x + i, y - 34 + j, 1, 1, 1);
    R(x - w - 1, y - 34 + j, 1, 1, 0);
    R(x + w, y - 34 + j, 1, 1, 0);
  }
  R(x - 6, y - 35, 12, 1, 0);
  R(x, y - 28, 1, 18, 0);
  R(x - 8, y - 10, 17, 2, 0);
  R(x - 7, y - 9, 15, 5, 3);
  for (let i = 0; i < 15; i += 4) for (let j = 0; j < 4; j += 2) R(x - 7 + i + (j & 2 ? 2 : 0), y - 9 + j, 2, 2, 1);
  R(x - 7, y - 4, 15, 1, 0);
  R(x - 6, y - 3, 1, 3, 0);
  R(x + 6, y - 3, 1, 3, 0);
};
export const porte = (x, o) => {
  R(x - 5, QY - 15, 11, 15, 0);
  R(x - 4, QY - 16, 9, 1, 0);
  R(x - 3, QY - 17, 7, 1, 0);
  if (o < 1) {
    const w = round(9 * (1 - o));
    R(x - 4, QY - 15, w, 15, 1);
    if (w > 5) {
      R(x - 3, QY - 13, w - 2, 5, 2);
      R(x - 3, QY - 6, w - 2, 4, 2);
    }
    if (w > 3) R(x - 4 + w - 2, QY - 8, 1, 2, 3);
  }
};
SCENES.vieux = (a, t, passe, libre, s, e, dt, lieu) => {
  if (!passe) return;
  s.dur = 8;
  const pA = a + (mob ? 8 : 12),
    pB = a + W - (mob ? 9 : libre ? 52 : 12),
    z = s.u.trab != null ? t - s.u.trab : -1;
  // la traboule
  if (z > 9) s.u.trab = null;
  porte(pA, z >= 0 ? min(va(z, 1, 1.4), 1 - va(z, 2.2, 2.6)) : 0);
  porte(pB, z >= 0 ? min(va(z, 3.4, 3.8), 1 - va(z, 8.2, 8.6)) : 0);
  if (z >= 0) {
    const g = s.u.passe;
    if (z < 2.4) {
      const u = va(z, 0, 1.5);
      pion(g, pA - (mob ? 26 : 34) * (1 - u), QY + 12 * (1 - u), 1, u < 1, t, { o: 1 - va(z, 1.7, 2.1), v: 9 });
    } else if (z > 3.7) {
      const u = va(z, 4, 8.2);
      pion(
        g,
        pB - (u < 0.5 ? u : 1 - u) * (mob ? 34 : 70),
        QY + 14 * min(1, min(u, 1 - u) * 6),
        u < 0.5 ? -1 : 1,
        true,
        t,
        { o: min(va(z, 3.7, 4), 1 - va(z, 7.9, 8.2)) },
      );
      if (z > 4.6 && z < 6) bulle(pB - (u < 0.5 ? u : 1 - u) * (mob ? 34 : 70), QY + 12, "!");
    }
  }
  if (e >= 0) guignol(a, s, t, e, libre, lieu);
  // la terrasse
  const xs = mob ? [a + W * 0.78] : [a + W * 0.33, a + W * 0.47],
    y = QY + 21;
  xs.forEach((x, i) => {
    pion(acteur(s, "a" + i, { b: "" }), x - 15, y + 1, 1, false, t, { assis: 1 });
    pion(acteur(s, "b" + i, { b: i ? "chapeau" : "" }), x + 16, y + 1, -1, false, t, { assis: 1 });
    tableau(x, y);
    const q = (t + i * 5) % 11;
    if (q < 2.2) bulle(x + (floor((t + i * 5) / 11) & 1 ? 16 : -15), y - 1, ["coeur", "note"][i]);
  });
  const T0 = 15,
    q = (t - s.t0 + 1) % T0,
    no = floor((t - s.t0 + 1) / T0),
    x0 = mob ? a + W * 0.4 : a + round(W * 0.1) + 49,
    but = xs[no % xs.length] - 30,
    u = q < 1 ? 0 : q < 5 ? va(q, 1, 5) : q < 7.4 ? 1 : q < 11.4 ? 1 - va(q, 7.4, 11.4) : 0,
    x = x0 + (but - x0) * u,
    sy = QY + min(1, u * 5) * 17,
    serv = acteur(s, "s", { f: 0, c: 3, b: "" }),
    o = mob ? 1 : min(va(q, 0.4, 1), 1 - va(q, 11.4, 12)),
    d = q < 7.4 ? 1 : -1;
  if (o > 0) {
    pion(serv, x, sy, d, u > 0 && u < 1, t, { o });
    if (u > 0.02 || mob) {
      const px = x + d * 4,
        py = sy - 21 + (u < 1 && u > 0 ? floor(t * 7) & 1 : 0);
      R(px - 7, py - 1, 15, 4, 3);
      R(px - 6, py, 13, 2, 0);
      R(px + (d > 0 ? 3 : -3), py + 2, 1, 8, 0);
      if (q < 6) {
        R(px - 5, py - 6, 5, 6, 3);
        R(px - 4, py - 5, 3, 5, 0);
        R(px - 3, py - 7, 1, 3, 0);
        R(px + 1, py - 4, 6, 4, 3);
        R(px + 2, py - 3, 4, 3, 1);
      }
    }
  }
};
/* Guignol : à une fenêtre quand la façade est libre, sinon (et toujours sur téléphone) dans un castelet qui sort des pavés */
function guignol(a, s, t, e, libre, no) {
  const f = !mob && libre && haut(no, W * 0.1, W * 0.25) > 66,
    gx = mob ? a + 22 : libre ? a + round(W * 0.1) + 29 : a + 47,
    o = min(va(e, 0, 0.4), 1 - va(e, 7.5, 8)),
    w = round(17 * o);
  let gy = QY - 44;
  c.save();
  if (!f) {
    const S0 = QY + 17;
    gy = QY + 4 + (1 - o) * 42;
    c.beginPath();
    c.rect(gx - 24, 0, 48, S0 + 1);
    c.clip();
    R(gx - 19, gy + 3, 38, 14, 0);
    for (let i = 0; i < 36; i += 6) {
      R(gx - 18 + i, gy + 3, 6, 13, i % 12 ? 3 : 1);
    }
    for (let i = 0; i < 40; i += 5) R(gx - 20 + i, gy - 26 + (i % 10 ? 1 : 0), 5, 4, i % 10 ? 1 : 3);
    R(gx - 20, gy - 27, 40, 1, 0);
  }
  R(gx - 19, gy - 23, 38, 25, 0);
  R(gx - 18, gy - 22, 36, 22, 1);
  R(gx - 17, gy - 21, 34, 21, 0);
  c.save();
  c.beginPath();
  c.rect(gx - 17, sn(gy) - 21, 34, 21);
  c.clip();
  const m = min(va(e, 0.5, 1.1), 1 - va(e, 6.8, 7.4)),
    tape = e > 3 && e < 5.6,
    k = tape ? floor(e * 5) & 1 : 0,
    G = acteur(s, "G", { f: 3, c: 1, b: "guignol" }),
    B = acteur(s, "D", { f: 2, c: 0, b: "gendarme" }),
    dm = min(va(e, 1.4, 2), 1 - va(e, 5.2, 5.6));
  pion(G, gx - 7 + (e > 5.8 ? sin(t * 12) : 0), gy + 22 - 20 * m, 1, false, t);
  pion(B, gx + 9, gy + 22 - 20 * dm + (k ? 3 : 0), -1, false, t);
  if (m > 0.5)
    for (let i = 0; i < 11; i++)
      R(gx - 3 + round(k ? i : i * 0.4), gy - 10 - round(k ? i * 0.1 : i), 2, 2, i % 4 ? 3 : 2);
  c.restore();
  const ri = f ? w : round(17 * min(va(e, 0.3, 0.7), 1 - va(e, 7.2, 7.6)));
  for (const q of [-1, 1])
    for (let i = 0; i < 17 - ri * 0.7; i++) R(gx + q * (17 - i) - (q > 0 ? 1 : 0), gy - 21, 1, 21, i % 4 < 2 ? 3 : 2);
  R(gx - 21, gy, 42, 3, 0);
  R(gx - 20, gy, 40, 2, 3);
  if (tape && k)
    for (const [i, j] of [
      [0, 0],
      [3, -3],
      [-3, -2],
      [4, 1],
    ])
      R(gx + 9 + i, gy - 20 + j, 2, 2, 3);
  c.restore();
  if (e > 5.8 && e < 6.9) bulle(gx - 6, gy + 1, "note");
}
CLICS.vieux = (x, y, t, s) => {
  if (!s) return;
  if (y < QY - 24) lance("vieux", t);
  else if (s.u.trab == null) {
    s.u.trab = t;
    s.u.passe = auHasard();
  }
};

const ecran = (k, a) => {
  const i = stages.findIndex((q) => q.sc == ix(k));
  if (i < 0) return null;
  const r = ST[i];
  return { x: r.x - ix(k) * W + a, y: r.y, w: r.w, h: r.h };
};
const dessin = (rows, o = { 0: 0, 1: 1, 2: 2, 3: 3 }, b = 3) => spr(rows, o, b);
const trait = (x0, y0, x1, y1, ep, to) => {
  const n = max(abs(x1 - x0), abs(y1 - y0), 1),
    X = sn(x0),
    Y = sn(y0);
  for (let i = 0; i <= n; i++)
    R(X + round(((x1 - x0) * i) / n) - (ep >> 1), Y + round(((y1 - y0) * i) / n) - (ep >> 1), ep, ep, to);
};

/* Quais de Saône : la pêche, la botte ou le trop gros poisson */
const POISSON = dessin([
    "......0000......",
    "...0000220000..0",
    "..022222222220.00",
    ".0232222111222000",
    ".0222221111122200",
    "..022222222220.00",
    "...0000220000..0",
    "......0000......",
  ]),
  BOTTE = dessin(["00000..", "01110..", "01110..", "01110..", "0111000", "0111110", "0000000"]);
const gerbe = (x, y, q) => {
  if (q < 0 || q > 1) return;
  for (let i = 0; i < 9; i++) {
    const d = (i - 4) * 3 * q * 2.2;
    R(x + d, y - sin(q * PI) * (14 - abs(i - 4) * 2), 2, 2, i % 2 ? 3 : 2);
  }
  R(x - 10 * q - 3, y, 20 * q + 6, 1, 3);
};
SCENES.quais = (a, t, passe, libre, s, e) => {
  if (!passe) return;
  s.dur = 9;
  const xs = mob ? [0.52, 0.8] : [0.13, 0.47, 0.62],
    qui = (s.u.qui ??= hasard(xs.length)),
    gros = s.r > 0.5;
  xs.forEach((v, i) => {
    const x = a + round(W * v),
      g = acteur(s, i, { b: ["chapeau", "", "echarpe"][i] }),
      ev = e >= 0 && i == qui,
      tombe = ev && gros && e > 2.6 && e < 8.4,
      sort = ev && gros && e >= 8.4 ? va(e, 8.4, 8.9) : 1,
      bout = x + 17,
      eau = RY + (mob ? 7 : 9),
      bal = floor(t * 1.5 + i) & 1;
    if (!tombe) {
      const h = ev && e < 2.4 ? floor(t * 12) & 1 : 0;
      pion(g, x + h, QY + 3, 1, false, t, { assis: 1 });
      R(x - 3, QY + 3, 2, 5 + bal, 0);
      R(x + 2, QY + 3, 2, 6 - bal, 0);
      if (ev && e >= 1.2 && e < 2.6) {
        trait(x + 5, QY - 4, bout - 3, QY - 11, 1, 0);
        trait(bout - 3, QY - 11, bout + 1, QY - 4, 1, 0);
        trait(bout + 1, QY - 4, bout + 1 + (floor(t * 14) & 1), eau, 1, 3);
        gerbe(bout + 1, eau, (e * 2.2) % 1);
        bulle(x, QY + 3, "!");
      } else if (!ev || e < 1.2 || e > 8.2 || (!gros && e > 4.6)) {
        const bx = 5 + 12 * sort;
        trait(x + 5, QY - 4, x + bx, QY - 4 - 10 * sort, 1, 0);
        if (sort == 1) {
          const l = ev && !gros && e > 4.6 ? va(e, 4.6, 5.2) : 1,
            f = sin(t * 2 + i * 2) * 0.7;
          R(bout, QY - 14, 1, (eau - QY + 13) * l, 3);
          if (l == 1) {
            R(bout - 1, eau - 1 + f, 3, 2, 3);
            R(bout - 1, eau - 2 + f, 3, 1, 0);
          }
        }
      }
      if (ev && !gros && e >= 2.6 && e <= 4.6) {
        trait(x + 5, QY - 4, bout - 4, QY - 18, 1, 0);
        const y = eau - min(1, (e - 2.6) * 1.6) * (eau - QY + 3);
        R(bout - 4, QY - 18, 1, max(0, y - QY + 18), 3);
        D(BOTTE, bout - 8 + sin(t * 5) * 2, y);
        gerbe(bout - 3, eau, (e - 2.6) * 1.6);
        if (e > 3.4) bulle(x, QY + 3, "...");
      }
    }
    if (ev && gros && e >= 2.4) {
      const q = va(e, 2.4, 4);
      if (q < 1) {
        c.save();
        c.beginPath();
        c.rect(0, 0, W, eau + 2);
        c.clip();
        D(POISSON, bout - 6 + q * 24, eau - 2 - sin(q * PI) * 34);
        c.restore();
      }
      if (e < 3.6) {
        const k = va(e, 2.6, 3.6);
        pion(g, x + k * 26, QY + 3 - sin(k * PI) * 16 + k * (eau - QY + 17), 1, false, t, { sol: eau });
      }
      gerbe(bout - 8, eau, (e - 3.5) * 1.4);
      gerbe(bout + 20, eau, (e - 3.9) * 1.4);
      if (e > 4 && e < 7.4) {
        const k = va(e, 5, 7.4),
          y = eau + 4 + 14 * (1 - va(e, 4, 4.5)) + sin(t * 4) * 0.7 * va(e, 4.5, 5);
        pion(g, x + 26 - k * 26, y, -1, false, t, { sol: eau });
        R(x + 16 - k * 26, eau, 20, 1, 3);
        if (e > 4.5 && e < 5.6) bulle(x + 26 - k * 26, eau + 3, "!");
      }
      if (e >= 7.4 && e < 8.4) {
        const k = va(e, 7.4, 8.3);
        pion(g, x, eau + 4 - k * (eau + 1 - QY), k < 1 ? -1 : 1, k < 1, t, { v: 12, sol: k < 0.75 ? eau : H });
      }
    }
  });
  if (e < 0) s.u.qui = null;
};
CLICS.quais = (x, y, t) => {
  if (y > QY - 24) lance("quais", t);
};

/* Bellecour : des chats dans la roue, les pigeons sur la statue */
const PIG = [
  dessin([".00...", "0300..", ".11111", "..1110", "..0.0."]),
  dessin([".0...0", "0300.1", ".11110", "..111.", "......"]),
  dessin(["......", "03000.", ".11111", ".1110.", "1...0."]),
];
SCENES.bellecour = (a, t, passe, libre, s, e, dt, no) => {
  s.dur = 99;
  if (!passe) {
    if (wheel && !wheel.fond) {
      const X = wheel.x - cx,
        a0 = t * 0.16;
      for (let k = 0; k < 12; k += 2) {
        const q = a0 + (k * PI) / 6,
          gx = X + cos(q) * wheel.r,
          gy = wheel.y + sin(q) * wheel.r,
          im = (s.m[k] ??= petit());
        c.drawImage(im, 0, 0, 7, 6, sn(gx) - 3, sn(gy) - 3, 7, 6);
        R(sn(gx) - 3, sn(gy) + 3, 7, 3, 0);
        R(sn(gx) - 2, sn(gy) + 3, 5, 2, k % 4 ? 3 : 2);
      }
    }
    return;
  }
  const st = (statue ?? 0) - cx,
    rs = st - a,
    sol = QY + 17,
    places = [
      [2, -73],
      [-8, -67],
      [9, -66],
      [-15, -29],
      [14, -29],
      [-5, -57],
      [17, -64],
      [0, -29],
      [-10, -31],
    ],
    n = mob ? 6 : 9,
    hl = haut(no, rs - 8, rs + 8) - 5;
  promeneurs(a, t, s, mob ? 1 : 2);
  // le gardien entre par le bord le plus proche ; les pigeons repartent quand il est là
  const G = s.u.G,
    dep = G?.la != null ? G.la + 1.5 : 99;
  if (e >= 0) {
    const cote = rs < W / 2 ? -1 : 1;
    if (!G) s.u.G = { x: cote < 0 ? -16 : W + 16, cote, la: null };
    else {
      const ici = rs + G.cote * (mob ? -26 : 30),
        fini = e > dep + 2.6;
      if (fini ? vers(G, G.cote < 0 ? -18 : W + 18, 38, dt) : e > 1.2 && vers(G, ici, 52, dt)) {
        if (fini) {
          s.u.G = null;
          finir(s, t);
        } else G.la ??= e;
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const bx = W * (mob ? 0.5 : 0.12) + rnd(i * 5) * W * (mob ? 0.42 : 0.24),
      by = QY + 9 + rnd(i * 3) * 13,
      [px, py] = places[i],
      q0 = 0.1 + i * 0.2,
      z = e < 0 ? 0 : e < dep ? va(e, q0, q0 + 1.2) : 1 - va(e, dep + i * 0.08, dep + 1.4 + i * 0.08),
      vole = z > 0 && z < 1,
      zz = z * z * (3 - 2 * z);
    const x = a + bx + (rs + px - bx) * zz,
      y = by + (QY + max(py, -hl) - by) * zz - sin(z * PI) * 18,
      im = vole ? PIG[1 + (floor(t * 12 + i) & 1)] : PIG[sin(t * 2 + i * 2) > 0.4 && z == 0 ? 2 : 0];
    D(rs + px > bx == e >= dep || (!vole && i % 2) ? im : im.flip, x - 4, y - 6);
  }
  if (s.u.G && G) {
    const g = acteur(s, "gardien", { b: "chapeau", c: 1, f: 3 }),
      part = e > dep + 2.6,
      arr = G.la != null && !part;
    pion(
      g,
      a + G.x,
      sol - (arr ? abs(sin((e - G.la) * 9)) * 5 * doux(e - G.la, 2.4, 3) : 0),
      arr ? rs - G.x : part ? G.cote : -G.cote,
      !arr && e > 1.2,
      t,
    );
    if (arr && e < G.la + 2.4) bulle(a + G.x, sol - 2, "!");
  }
  if (e > 2.6 && e < dep && hl > 95) bulle(st + 3, QY - 69, "coeur");
};
CLICS.bellecour = (x, y, t) => {
  if (y > QY - 100) lance("bellecour", t);
};

/* La Confluence : vélo, paddle, et la péniche qui donne un concert */
const velo = (g, x, y, d, t) => {
  x = sn(x);
  const k = floor(t * 8) & 1;
  for (const w of [-7, 7]) {
    ell_(x + w, y - 4, 4, 0);
    ell_(x + w, y - 4, 3, 3);
    R(x + w - (k ? 2 : 0), y - 4 - (k ? 0 : 2), k ? 5 : 1, k ? 1 : 5, 1);
  }
  trait(x - 7, y - 4, x - 1, y - 9, 1, 0);
  trait(x - 1, y - 9, x + d * 6, y - 9, 1, 0);
  trait(x + d * 6, y - 11, x + d * 7, y - 4, 1, 0);
  trait(x - 1, y - 9, x + 1, y - 3, 1, 0);
  trait(x + 1, y - 3, x + d * 6, y - 9, 1, 0);
  pion(g, x - d, y - 9, d, false, t, { assis: 1 });
  R(x + 1 + (k ? 1 : -1), y - 7, 2, 5, 0);
};
const pagaie = (g, x, y, d, t) => {
  x = sn(x);
  y = sn(y);
  const k = sin(t * 2.2);
  pion(g, x, y - 2, d, false, t);
  R(x - 14, y - 1, 29, 3, 0);
  R(x - 13, y - 1, 27, 1, 3);
  const b = d * round(8 - k * 4);
  trait(x + d * round(5 + k * 3), y - 15, x + b, y + 3, 1, 0);
  R(x + b - 1, y + 1, 3, 4, 1);
  R(x - 18 - k * 2, y + 3, 9, 1, 3);
};
SCENES.confluence = (a, t, passe, libre, s, e, dt, no) => {
  if (!passe) return;
  s.dur = 17;
  {
    const T0 = 19,
      q = (((t - s.t0 + 7) % T0) / T0) * 1.5,
      n = floor((t - s.t0 + 7) / T0),
      d = n & 1 ? -1 : 1;
    if (q < 1)
      velo(
        acteur(s, "v" + (n % 3), { b: ["echarpe", "sac", "chapeau"][n % 3] }),
        a + (d > 0 ? q : 1 - q) * (W + 60) - 30,
        QY + 2,
        d,
        t,
      );
  }
  // l'eau visible commence à droite du panneau et s'arrête au-dessus de la barre du bas
  {
    const b = OB[no]?.at(-1),
      g0 = !mob && b && b.y + b.h > QY ? b.x + b.w + 20 : mob ? 24 : W * 0.3,
      g1 = W - (mob ? 24 : 26),
      y = min(RY + (mob ? 10 : 11), NV.y - 4);
    pagaie(
      acteur(s, "p", { b: "" }),
      a + (g0 + g1) / 2 + (sin(t * 0.16) * (g1 - g0)) / 2,
      y,
      cos(t * 0.16) > 0 ? 1 : -1,
      t,
    );
    if (e >= 0) {
      const L = mob ? 92 : 116;
      c.save();
      if (g0 > W * 0.35) {
        c.translate(2 * a + W, 0);
        c.scale(-1, 1);
      }
      const x = sn(a - L - 4 + (e / 17) * (W + L + 8)),
        yy = sn(min(y + 3, NV.y - 4) + sin(t * 1.4) * 0.6);
      for (let k = 0; k < 7; k++)
        R(x + (k > 3 ? k - 3 : 0), yy - 3 + k, L - (k > 3 ? (k - 3) * 2 : 0), 1, k == 1 ? 3 : 0);
      R(x + 3, yy - 16, 17, 14, 0);
      R(x + 4, yy - 15, 15, 12, 3);
      R(x + 6, yy - 13, 4, 4, 0);
      R(x + 12, yy - 13, 4, 4, 0);
      R(x + 24, yy - 5, L - 30, 2, 2);
      R(x + 24, yy - 26, 1, 23, 0);
      R(x + L - 7, yy - 26, 1, 23, 0);
      for (let i = 0; i < L - 31; i++) {
        const u = (i / (L - 31)) * 2 - 1,
          z = yy - 26 + round((1 - u * u) * 5);
        R(x + 24 + i, z, 1, 1, 0);
        if (i % 8 == 4) R(x + 23 + i, z + 1, 3, 3, floor(t * 3 + i / 8) & 1 ? 3 : 2);
      }
      const n = mob ? 3 : 4;
      for (let i = 0; i < n; i++) {
        const X = x + 36 + round((i * (L - 50)) / (n - 1)),
          g = acteur(s, "z" + i, { b: ["guitare", "", "sac", "guitare"][i] && "" }),
          Y = sn(yy - 5 - abs(sin(t * 5 + i * 1.3)) * 2);
        pion(g, X, Y, i % 2 ? -1 : 1, true, t, { v: 5 });
        if (i % 3 == 0) {
          R(X - 5, Y - 6, 8, 5, 0);
          R(X - 4, Y - 5, 6, 3, 2);
          trait(X + 3, Y - 5, X + 9, Y - 9, 2, 0);
        }
        if (i == 1) {
          R(X + 7, Y - 9, 1, 10, 0);
          R(X + 5, Y - 11, 4, 4, 0);
          R(X + 6, Y - 10, 2, 2, 3);
        }
        if (i == 2) {
          R(X - 8, yy - 9, 8, 6, 0);
          R(X - 7, yy - 8, 6, 4, 3);
          R(X + 4, yy - 10, 7, 1, 0);
          R(X + 7, yy - 10, 1, 7, 0);
        }
      }
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.5 + i * 0.25) % 1,
          X = x + L * 0.4 + i * 14 + sin(t * 3 + i) * 3,
          Y = yy - 26 - u * 22;
        R(X, Y, 1, 6, 0);
        R(X - 2, Y + 4, 3, 3, 0);
        R(X + 1, Y, 3, 1, 0);
      }
      c.restore();
    }
  }
};
CLICS.confluence = (x, y, t) => {
  if (y > QY - 6) lance("confluence", t);
};

/* Tête d'Or : la barque et ses canetons, la girafe qui chipe les chapeaux */
const chapeau = (x, y) => {
    x = sn(x);
    y = sn(y);
    R(x - 5, y, 11, 1, 0);
    R(x - 3, y - 4, 7, 4, 0);
    R(x - 3, y - 2, 7, 1, 3);
  },
  CANETON = dessin([".00...", "0300..", ".0222.", "..222."]);
SCENES.parc = (a, t, passe, libre, s, e, dt) => {
  if (!passe) return;
  s.dur = 99;
  {
    const T0 = (W + 150) / 9,
      q = ((t - s.t0 + T0 * 0.35) % T0) / T0,
      n = floor((t - s.t0 + T0 * 0.35) / T0),
      d = n & 1 ? -1 : 1,
      x = sn(a + (d > 0 ? q : 1 - q) * (W + 150) - 75),
      y = min(RY + 12, NV.y - 5),
      k = round(sin(t * 2) * 2) / 2;
    pion(acteur(s, "r", { b: "chapeau" }), x, y - 1, d, false, t, { assis: 1 });
    for (let j = 0; j < 5; j++) R(x - 15 + j, y - 4 + j, 31 - j * 2, 1, j == 0 || j == 4 ? 0 : j == 1 ? 3 : 2);
    const rx = round(9 + k * 3);
    trait(x + 2, y - 5, x - d * rx, y + 3 + k, 1, 0);
    R(x - d * (rx + 1) - 1, y + 2 + k, 3, 2, 3);
    R(x - d * 22, y + 1, 10, 1, 3);
    for (let i = 0; i < 3; i++) {
      const im = CANETON;
      D(d > 0 ? im.flip : im, x - d * (29 + i * 10) - 3, y - 4.6 + sin(t * 3 + i) * 0.6);
    }
  }
  // la girafe et le passant arrivent du même bord, libre de tout panneau
  if (e < 0) {
    s.u.h = null;
    return;
  }
  const h = (s.u.h ??= { g: auHasard({ f: 2, c: 0, b: "chapeau" }) });
  h.nu ??= auHasard({ ...h.g.q, b: "" });
  h.nu.v = h.g.v;
  const sol = QY + 9,
    mi = !mob && SC[ix("parc")].cote ? -1 : 1,
    mx = (v) => (mi < 0 ? 2 * a + W - v : v),
    x1 = a + W * (mob ? 0.55 : 0.79),
    x0 = a + W + 16,
    TA = 2.6,
    TB = (x0 - x1) / 36,
    u = va(e, 0, TA),
    x = e < 7 ? x0 + (x1 - x0) * u : x1 + (e - 7) * 36,
    pris = e > 3.8;
  if (e > 7 + TB) {
    finir(s, t);
    return;
  }
  // le cou plonge depuis le bord de l'écran, prend le chapeau et remonte
  const v = min(va(e, 2.4, 3.8), 1 - va(e, 4.2, 6)),
    v2 = v * v * (3 - 2 * v),
    bx = a + W + 10,
    by = QY - (mob ? 46 : 40),
    tx = sn(bx + 6 - (bx + 6 - x1 - 9) * v2),
    ty = sn(by - 6 + (sol - 17 - by + 6) * v2);
  pion(
    pris ? h.nu : h.g,
    mx(x),
    sol - (e > 5 && e < 6.4 ? abs(sin(((e - 5) * PI) / 0.35)) * 5 : 0),
    (e < 4.1 ? -1 : 1) * mi,
    u < 1 || e > 7,
    t,
    { v: 8 },
  );
  if (v > 0) {
    const pas = (k) => {
      const q = k / 44;
      return [tx + round(bx - tx + (9 - (bx - tx)) * q), ty + round(by - ty + (2 - (by - ty)) * q * q)];
    };
    for (let k = 0; k <= 44; k++) {
      const [X, Y] = pas(k);
      R(mx(X) - 4, Y - 4, 9, 9, 0);
    }
    for (let k = 0; k <= 44; k++) {
      const [X, Y] = pas(k);
      R(mx(X) - 3, Y - 3, 7, 7, 3);
    }
    for (let k = 4; k < 42; k += 8) {
      const [X, Y] = pas(k);
      R(mx(X) - 2 + (k % 16 ? 2 : 0), Y - 2, 3, 3, 1);
    }
    const B = (X, Y, w, h, q) => R(mi < 0 ? mx(tx + X) - w + 1 : tx + X, ty + Y, w, h, q);
    B(-7, -3, 17, 9, 0);
    B(-6, -2, 15, 7, 3);
    B(-6, 2, 4, 3, 1);
    B(1, -1, 2, 2, 0);
    B(4, -8, 2, 6, 0);
    B(8, -8, 2, 6, 0);
    B(10, -5, 5, 3, 0);
    if (pris) chapeau(mx(tx - 6), ty + 6);
  }
  if (e > 4 && e < 5) bulle(mx(x), sol, "?");
  else if (e >= 5 && e < 6.6) bulle(mx(x), sol, "!");
};
CLICS.parc = (x, y, t) => {
  if (y > QY - 30) lance("parc", t);
};

/* Théâtre antique : le concert, et les coussins des Nuits de Fourvière */
SCENES.theatre = (a, t, passe, libre, s, e, dt, no) => {
  if (!passe) return;
  s.dur = 9;
  const env = doux(e, 6.2),
    x0 = a + W * (mob ? 0.5 : SC[ix("theatre")].cote ? 0.6 : 0.4),
    sol = QY + (mob ? 8 : 9);
  for (let j = 0; j < 4; j++) R(x0 - 19 + j, sol - 1 + j, 39 - j * 2, 1, j ? 1 : 2);
  for (let i = -15; i <= 15; i++) if (bay(i + 40, floor(t * 3)) < 0.6) R(x0 + i, sol, 1, 1, 3);
  const g = acteur(s, "chanteur", { f: 3, c: 0, b: "echarpe" }),
    dn = sin(t * 4),
    salue = e > 6;
  pion(g, x0 + dn * 1.5 * (1 - doux(e - 6, 3)), sol - abs(sin(t * 7)) * 3 * env, dn > 0 || salue ? 1 : -1, false, t);
  R(x0 + 7, sol - 10, 1, 11, 3);
  R(x0 + 5, sol - 12, 4, 3, 3);
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.4 + i / 3) % 1,
      X = x0 + (i % 2 ? 14 : -14) + sin(t * 2 + i) * 3,
      Y = sol - 15 - u * 16;
    if (u < 0.9) {
      R(X, Y, 1, 5, 3);
      R(X - 2, Y + 3, 3, 2, 3);
      R(X + 1, Y, 2, 1, 3);
    }
  }
  if (salue && e < 8.6) bulle(x0, sol, "coeur");
  const n = mob ? 6 : 11,
    yb = QY + (mob ? 21 : 24);
  for (let i = 0; i < n; i++) {
    const x = a + W * (mob ? 0.1 + i * 0.16 : 0.06 + i * 0.088) + rnd(i * 7) * 5,
      h = abs(sin(t * 6 + i)) * 3 * env;
    pion(acteur(s, "s" + i, { dos: 1, b: "" }), x, yb + (i % 2) * 2 - h, 1, false, t, { assis: 1 });
  }
  if (e >= 0)
    for (let i = 0; i < 18; i++) {
      const t0 = 0.4 + i * 0.24,
        q = va(e, t0, t0 + 1.1);
      if (q <= 0) continue;
      const r = va(e, 8.3, 8.9);
      if (r >= 1) continue;
      const x1 = x0 + (rnd(i * 5) - 0.5) * 64,
        xs = a + W * (0.06 + rnd(i * 3) * 0.88),
        x = xs + (x1 - xs) * q,
        y =
          yb -
          14 +
          (sol + 2 + rnd(i) * 6 - yb + 14) * q -
          sin(q * PI) * min(30 + rnd(i * 9) * 26, haut(no, min(xs, x1) - a - 6, max(xs, x1) - a + 6) + 3);
      const l = round(4 * (1 - r)),
        h = round(3 * (1 - r));
      R(sn(x) - l, sn(y) + 3 - h * 2, l * 2, h * 2, 0);
      if (l > 1 && h > 1) R(sn(x) - l + 1, sn(y) + 4 - h * 2, l * 2 - 2, h * 2 - 2, (i % 3) + 1);
    }
};
CLICS.theatre = (x, y, t) => {
  if (y > QY - 6) lance("theatre", t);
};

/* Hôtel-Dieu : le médecin court après son patient, parfois l'inverse */
/* o : av le premier et ar le second en pixels depuis le bord du lieu, d le sens, inv quand le patient poursuit le médecin */
SCENES.hoteldieu = (a, t, passe, libre, s, e, dt) => {
  if (!passe) return;
  s.dur = 99;
  const pat = acteur(s, "p", { f: 2, c: 3, b: "" }),
    doc = acteur(s, "d", { f: 0, c: 3, b: "docteur" }),
    y = QY + 2,
    L = mob ? 34 : 46,
    v = (W + 90) / 11;
  const o = (s.u.o ??= { av: W * 0.2 + L, ar: W * 0.2, d: 1, inv: false, att: 0, stop: 0, pied: -9, ser: 7 }),
    hors = o.att > 0,
    place = (d, inv) => {
      o.d = d;
      o.inv = inv;
      o.av = d > 0 ? -20 : W + 20;
      o.ar = o.av - d * L;
    };
  if (e >= 0 && !s.u.ev) {
    s.u.ev = 1;
    if (hors) {
      o.att = 0;
      place(o.d, true);
    } else {
      o.stop = 1.3;
    }
  }
  if (o.stop > 0) {
    o.stop -= dt;
    if (o.stop <= 0) {
      [o.av, o.ar] = [o.ar, o.av];
      o.d = -o.d;
      o.inv = true;
    }
  } // ils s'arrêtent, se regardent, et la course repart à l'envers
  else if (o.att > 0) {
    o.att -= dt;
    if (o.att <= 0) place(o.d, false);
  } else {
    const q = o.d * v * (o.inv ? 1.25 : 1) * dt;
    o.av += q;
    o.ar += q;
    if (o.d > 0 ? o.ar > W + 30 : o.ar < -30) {
      o.d = -o.d;
      o.inv = false;
      o.att = 4;
      if (s.u.ev) {
        s.u.ev = 0;
        finir(s, t);
      }
    }
  }
  if (o.att > 0) return;
  const xp = o.inv ? o.ar : o.av,
    xd = o.inv ? o.av : o.ar,
    bloque = o.stop > 0,
    dp = bloque && o.stop < 1 ? xd - xp : o.d,
    dd = o.d,
    vite = { v: 12 };
  // la perfusion et la seringue suivent les demi-tours au lieu de sauter d'un côté à l'autre
  const f = { x: o.pied },
    g = { x: o.ser };
  vers(f, dp > 0 ? -9 : 9, 70, dt);
  vers(g, dd > 0 ? 7 : -7, 70, dt);
  o.pied = f.x;
  o.ser = g.x;
  pion(doc, a + xd, y, dd, !bloque, t, vite);
  pion(pat, a + xp, y - (bloque && o.stop < 1 ? abs(sin(o.stop * 9)) * 3 : 0), dp, !bloque, t, vite);
  const X = sn(a + xp) + round(o.pied),
    Z = sn(a + xd) + round(o.ser);
  R(X, y - 19, 1, 19, 0);
  R(X - 3, y - 19, 7, 1, 0);
  R(X - 3, y - 18, 4, 5, 0);
  R(X - 2, y - 17, 2, 3, 3);
  R(X - 3, y - 1, 7, 1, 0);
  R(Z - 3, y - 11, 7, 3, 0);
  R(Z - 2, y - 10, 5, 1, 3);
  R(Z + (o.ser > 0 ? 4 : -6), y - 10, 3, 1, 0);
  if (bloque ? o.stop < 1 : floor(t * 1.5) % 3 == 0) bulle(a + (o.inv || (bloque && o.stop < 0.5) ? xd : xp), y, "!");
};
CLICS.hoteldieu = (x, y, t) => {
  if (y > QY - 20) lance("hoteldieu", t);
};

/* Île Barbe : le pique-nique et les fourmis */
const SAUC = dessin([".000000.", "01212110", "02111210", ".000000."]);
SCENES.barbe = (a, t, passe, libre, s, e) => {
  if (!passe) return;
  s.dur = 11;
  const x = a + round(W * (mob ? 0.34 : 0.42)),
    y = QY + (mob ? 5 : 7),
    trou = x + (mob ? 66 : 72);
  R(x - 19, y - 3, 39, 8, 0);
  for (let i = 0; i < 37; i++)
    for (let j = 0; j < 6; j++) R(x - 18 + i, y - 2 + j, 1, 1, (floor(i / 4) + floor(j / 2)) & 1 ? 3 : 1);
  R(trou - 6, y + 4, 13, 2, 0);
  R(trou - 4, y + 2, 9, 2, 0);
  R(trou - 2, y + 1, 5, 1, 0);
  R(trou - 4, y + 4, 9, 1, 2);
  R(trou - 1, y + 2, 3, 2, 0); // la fourmilière
  // les fourmis sortent de terre, prennent le saucisson et le rapportent chez elles ; le chapeau en sort un autre
  const port = va(e, 3.4, 8),
    lance = va(e, 9.4, 10.2),
    neuf = e >= 9.4,
    sx = neuf ? x - 24 + 26 * lance : x + 2 + port * (trou - x - 2),
    sy = neuf
      ? y - 8 - sin(lance * PI) * 16 + 8 * lance
      : y + (e > 3.2 ? 1 : 0) - (port > 0 && port < 1 ? floor(t * 10) & 1 : 0),
    fond = e >= 0 && !neuf ? va(e, 8, 8.6) : 0;
  const sauc = () => {
    if (fond >= 1) return;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, sn(y + 4));
    c.clip();
    D(SAUC, sx - 5, sy - 4 + fond * 9);
    c.restore();
  };
  if (neuf && lance < 0.5) sauc();
  const peur = e > 4 && e < 7 ? doux(e - 4, 3) : 0;
  pion(acteur(s, "a", { b: "chapeau" }), x - 24, y + 3 - abs(sin(t * 9)) * 3 * peur, 1, false, t, { assis: 1 });
  pion(acteur(s, "b", { b: "echarpe" }), x + 25, y + 3, -1, false, t, { assis: 1 });
  R(x + 7, y - 9, 3, 9, 0);
  R(x + 8, y - 6, 1, 5, 2);
  R(x + 12, y - 4, 4, 4, 0);
  R(x + 13, y - 4, 2, 2, 3);
  R(x - 9, y - 3, 8, 3, 0);
  R(x - 8, y - 3, 6, 2, 3); // bouteille, verre, pain
  if (!(neuf && lance < 0.5)) sauc();
  if (e >= 0)
    for (let i = 0; i < 9; i++) {
      const but = x - 10 + i * 3,
        q = va(e, i * 0.12, i * 0.12 + 2.1),
        X = e < 3.4 ? trou + (but - trou) * q : min(trou, but + port * (trou - x - 2) + (e > 8 ? (e - 8) * 26 : 0));
      if (q <= 0 || X >= trou - 1) continue;
      const k = floor(t * 10 + i) & 1;
      R(X, y + 3, 2, 2, 0);
      R(sn(X) + (k ? 0 : 1), y + 5, 1, 1, 0);
    }
  if (e < 0) {
    const q = (t - s.t0) % 12;
    if (q > 4 && q < 6) bulle(x - 24, y + 3, "coeur");
    if (q > 8 && q < 10) bulle(x + 25, y + 3, "note");
  } else {
    if (e > 2.6 && e < 4) bulle(x + 25, y + 3, "?");
    if (e > 4 && e < 7) bulle(x - 24, y + 3, "!");
    if (e > 8.2 && e < 9.4) bulle(x + 25, y + 3, "...");
    if (e > 10.2) bulle(x + 25, y + 3, "coeur");
  }
};
CLICS.barbe = (x, y, t) => {
  if (y > QY - 12) lance("barbe", t);
};

/* Opéra : les danseurs en ombres sous la verrière */
const DANSE = [
  [
    "...00....",
    "...00...0",
    "0000000000",
    "...00....",
    "...00....",
    "..0000...",
    ".000000..",
    "...00....",
    "...0.0...",
    "...0..0..",
    "..00..00.",
  ],
  [
    "...00....",
    ".0.00.0..",
    "..0000...",
    "...00....",
    "...00....",
    "..0000...",
    ".000000..",
    "...00....",
    "...00....",
    "...00....",
    "...000...",
  ],
  [
    "....00...",
    ".0..00..0",
    "..000000.",
    "....00...",
    "...000...",
    ".0000000.",
    "..000000.",
    ".00...000",
    "00......00",
    ".........",
    ".........",
  ],
  [
    ".0.00.0..",
    ".0.00.0..",
    "..0000...",
    "...00....",
    "...00....",
    ".000000..",
    "0000000..",
    "...0000..",
    "...0..000",
    "...0.....",
    "..00.....",
  ],
].map((r) => dessin(r, { 0: 0 }, 3));
SCENES.opera = (a, t, passe, libre, s, e) => {
  s.dur = 8.6;
  const E = ecran("opera", a),
    X = mob ? a + 18 : E.x - 9,
    w = mob ? W - 36 : E.w + 18,
    V = mob ? QY - 33 : E.y - 18,
    b = mob ? 17 : 23,
    C = X + w / 2,
    demi = w / 2 - 3;
  c.save();
  c.beginPath();
  for (let j = 0; j < b; j++) {
    const q = demi * sqrt(1 - (j / b) ** 2);
    c.rect(round(C - q), V - j, round(q * 2), 1);
  }
  c.clip();
  if (!passe) {
    if (e >= 0)
      for (let j = 0; j < b; j++)
        for (let i = 0; i < w; i += 1) {
          const v = abs(i - w / 2 - sin(t * 1.5) * w * 0.3) + j * 0.8;
          if (v < 26 * doux(e, 8, 3) && bay(i, j) < 0.75) R(X + i, V - j, 1, 1, 3);
        }
    c.restore();
    return;
  }
  const n = mob ? 3 : 5;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      x = C + (u - 0.5) * w * 0.72 + sin(t * 0.8 + i * 2) * 6,
      p = e >= 0 ? 2 : floor(t * 1.6 + i * 0.5) % 4,
      h = abs(sin(t * 3.2 + i)) * 5 * doux(e, 8);
    const im = DANSE[p];
    D(cos(t * 0.8 + i * 2) > 0 ? im : im.flip, x - 5, V - 11 - h);
  }
  c.restore();
  if (!libre && e >= 0) {
    const k = min(va(e, 0, 2.4), 1 - va(e, 6, 8.4)),
      m = a + W * 0.45 * k - 16 * (1 - k),
      bal = e > 2.4 && e < 6,
      u = bal ? (e - 2.4) / 3.6 : 0,
      y = QY + 18,
      ec = 8 + sin(u * PI) * 8;
    if (bal)
      for (let j = -5; j <= 5; j++) {
        const w = round(34 * sqrt(1 - (j * j) / 30) * doux(e - 2.4, 3.6, 3));
        for (let i = -w; i < w; i++) if (bay(i, j) < 0.3) R(m + i, y + j, 1, 1, 2);
      }
    for (const i of [-1, 1]) {
      const w = u * PI * 8,
        x = m + (bal ? cos(w) * ec * i : 8 * i),
        d = bal ? (cos(w) * i > 0 ? -1 : 1) : e < 4 ? 1 : -1;
      pion(
        acteur(s, "duo" + i, { b: i < 0 ? "echarpe" : "", f: i < 0 ? 3 : 2 }),
        x,
        y + (bal ? sin(w) * 3 * i : 0) - (bal ? abs(sin(u * PI * 9)) * 4 : 0),
        d,
        true,
        t,
        { v: 8 },
      );
    }
    if (bal)
      for (let i = 0; i < 9; i++) {
        const z = va(e, 2.8 + i * 0.3, 3.7 + i * 0.3);
        if (z > 0 && z < 1) {
          const X = m + (rnd(i * 5) - 0.5) * 60;
          R(X + sin(z * 7) * 3, QY - 22 + z * (38 + rnd(i) * 6), 2, 2, i % 2 ? 3 : 2);
        }
      }
    if (bal && e > 4.6) bulle(m, y - 4, "coeur");
  }
  const T0 = 17,
    q = (t - s.t0 + 6) % T0,
    no = floor((t - s.t0 + 6) / T0) % 3,
    porteX = a + (mob ? W * 0.5 : E.x - a + E.w * 0.5),
    u = va(q, 0, 9),
    x = a - 16 + (porteX - a + 16) * u,
    y = QY + 15 - va(q, 8, 9.4) * 15;
  if (q < 10)
    for (let i = 0; i < 2; i++)
      pion(acteur(s, no + "c" + i, { b: i ? "echarpe" : "chapeau" }), x - i * 14, y, 1, q < 9.4, t, {
        v: 5,
        o: 1 - va(q, 9.2 + i * 0.4, 9.6 + i * 0.4),
      });
  if (e > 1)
    for (let i = 0; i < 10; i++) {
      const z = (e - 1) * 0.35 - rnd(i),
        u = z % 1,
        k = C + (rnd(i * 3) - 0.5) * w;
      if (z > 0 && (z - u + 1 + rnd(i)) / 0.35 < 7)
        R(k + sin(u * 9 + i) * 3, V + 4 + u * (QY - V), 2, 2, i % 2 ? 3 : 2);
    }
}; // des fleurs tombent
CLICS.opera = (x, y, t) => lance("opera", t);

/* Gratte-Ciel : les fenêtres finissent par dessiner un chat */
const FEN5 = ["1...1", "11111", "1.1.1", "11111", ".111.", "11111", "11111", "11111", "1.1.1"],
  FEN4 = ["1..1", "1111", ".11.", "1111"];
SCENES.gratteciel = (a, t, passe, libre, s, e, dt) => {
  s.dur = 99;
  const E = ecran("gratteciel", a),
    tours = mob
      ? [
          [a + 6, 24, 24],
          [a + W - 30, 24, 24],
        ]
      : [
          [E.x - 35, 30, QY - E.y + 9 - 16],
          [E.x + E.w + 5, 30, QY - E.y + 9 - 26],
        ],
    k = min(va(e, 0, 2), 1 - va(e, 6, 8));
  if (!passe) {
    tours.forEach(([x, w, h], n) => {
      const M = mob ? FEN4 : FEN5;
      let l = 0;
      R(x - 1, QY - h - 15, w + 2, h + 15, 0);
      R(x, QY - h - 14, w, h + 14, 1);
      R(x + w - 6, QY - h - 14, 6, h + 14, e >= 0 ? 1 : 1);
      R(x - 2, QY - h - 16, w + 4, 2, 2);
      for (let y = QY - h - 10; y < QY - 10; y += 6, l++)
        for (let i = 3, q = 0; i < w - 4; i += 5, q++) {
          const base = rnd(i * 7 + y + floor(t * 0.12 + rnd(i * 3 + y * 5)) * 31) > 0.5,
            ordre = rnd(i * 5 + y * 3 + n),
            dl = mob ? l : l - 2;
          let on = base;
          if (e >= 0 && ordre < k) {
            on = M[dl]?.[q] == "1";
            if (dl == (mob ? 2 : 3) && e > 3.6 && e < 4 && M[dl]) on = true;
          }
          if (e >= 0 && ordre < k && on) R(x + i - 1, y - 2, 5, 6, 3);
          else R(x + i, y, 3, 3, on ? 3 : 0);
        }
    });
    return;
  }
  // un curieux entre, s'arrête pour regarder, puis repart d'où il vient
  promeneurs(a, t, s, mob ? 1 : 2);
  if (e < 0) return;
  const g = (s.u.g ??= { ...auHasard(), x: -16 }),
    ici = W * (mob ? 0.42 : 0.3),
    part = e > 6.6;
  if (part ? vers(g, -18, 48, dt) : vers(g, ici, 48, dt) && (g.la = 1)) {
    if (part && e > 8) {
      s.u.g = null;
      finir(s, t);
      return;
    }
  }
  const arr = g.la && !part;
  pion(arr ? deDos(g) : g, a + g.x, QY + 15, part ? -1 : 1, !arr, t);
  if (arr && e < 6.4) bulle(a + g.x, QY + 14, "!");
};
CLICS.gratteciel = (x, y, t) => lance("gratteciel", t);

/* Halle Tony Garnier : la file, le videur, et le resquilleur dans son carton */
SCENES.halle = (a, t, passe, libre, s, e) => {
  if (!passe) return;
  s.dur = 11;
  const px = a + W * (mob ? 0.64 : 0.52),
    y = QY + 8,
    n = mob ? 4 : 7,
    T0 = 3.4,
    q = (t - s.t0) % T0,
    no = floor((t - s.t0) / T0),
    av = va(q, 2.4, 3.4),
    videur = acteur(s, "v", { f: 0, c: 0, b: "" });
  R(px + 13, QY - 16, 14, 17, 0);
  R(px + 14, QY - 15, 12, 16, 3);
  R(px + 15, QY - 14, 10, 15, 2);
  for (let i = n; i >= 0; i--) {
    const g = acteur(s, "q" + (no + i)),
      queue = px - 9 - i * 14 + av * 14,
      x = i == n ? min(queue, a - 16 + (px - 9 - n * 14 - a + 16 + 14) * va(q, 0.1, 3.4)) : queue;
    if (i == 0 && av > 0) {
      pion(g, px - 9 + av * 28, y - av * 6, 1, true, t, { o: 1 - va(av, 0.8, 1) });
    } else pion(g, x, y - max(0, sin(t * 1.7 + g.v * 9) - 0.85) * 6, 1, av > 0 || (i == n && q > 0.1), t);
  }
  if (no > 12) for (const z in s.g) if (z[0] == "q" && +z.slice(1) < no - 2) delete s.g[z];
  const dort = e >= 0 && e > 4 && e < 7.6;
  pion(videur, px + (mob ? 33 : 31), y + 1, dort ? 1 : -1, false, t);
  for (let i = 0; i < 3; i++) R(px - 16 - i * (mob ? 24 : 34), y + 3, 1, 5, 0);
  R(px - 16 - (mob ? 48 : 68), y + 4, mob ? 48 : 68, 1, 3);
  if (e >= 0) {
    const pause = e > 3.2 && e < 4.2 ? 1 : 0;
    let x = a - 14 + (px + 20 - a + 14) * va(e - (e > 4.2 ? 1 : min(1, max(0, e - 3.2))), 0, 7.6),
      yy = y + 13 - va(e, 7.6, 8.6) * 13,
      b = !pause && e < 8.6 ? floor(t * 8) & 1 : 0;
    const vx2 = va(e, 8.6, 9.2);
    if (vx2 < 1) {
      c.save();
      c.beginPath();
      c.rect(sn(x) - 14 + 28 * vx2, 0, 28, H);
      c.clip();
      x = sn(x);
      yy = sn(yy);
      R(x - 9, yy - 12 - b, 19, 12, 0);
      R(x - 8, yy - 11 - b, 17, 10, 2);
      R(x - 8, yy - 11 - b, 17, 2, 3);
      R(x - 1, yy - 11 - b, 3, 10, 3);
      R(x - 6, yy - 6 - b, 4, 2, 0);
      if (!pause) {
        R(x - 6, yy - 1, 2, 2, 0);
        R(x + 4, yy - 1, 2, 2, 0);
      }
      R(x - 10, yy - 14 - b, 8, 2, 0);
      R(x + 3, yy - 14 - b, 8, 2, 0);
      R(x - 11, yy - 5 - b, 2, 1, 0);
      R(x - 12, yy - 8 - b, 1, 3, 0);
      c.restore();
    }
    if (pause) bulle(px + 31, y, "?");
    if (e > 9.2) bulle(px + 20, QY - 8, "coeur");
  }
};
CLICS.halle = (x, y, t) => {
  if (y > QY - 20) lance("halle", t);
};
