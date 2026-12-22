/* Outils de dessin au pixel. Couleurs : 0 sombre, 1 moyen, 2 vif, 3 clair. */
import { T, W, K, c, fin } from "./etat";
const { sin, cos, floor, round, min, max, sqrt } = Math;
export const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
  bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
export const rnd = (s) => {
    const v = sin(s * 127.1 + 311.7) * 43758.5453;
    return v - floor(v);
  },
  sm = (a, b, x) => {
    x = max(0, min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
export const hasard = (n) => floor(Math.random() * n);
/* mk : petite toile. x.r = rectangle plein, x.d = rectangle tramé, x.c = le canvas. */
export const mk = (w, h) => {
  const s = document.createElement("canvas");
  s.width = max(1, w);
  s.height = max(1, h);
  const x = s.getContext("2d");
  x.r = (X, Y, w, h, t) => {
    x.fillStyle = T[t];
    x.fillRect(round(X), round(Y), w, h);
  };
  x.d = (X, Y, w, h, t, q = 0.5) => {
    x.fillStyle = T[t];
    X = round(X);
    Y = round(Y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bay(X + i, Y + j) < q) x.fillRect(X + i, Y + j, 1, 1);
  };
  x.c = s;
  return x;
};
export const spr = (rows, map, bord = 3) => {
  const w = max(...rows.map((r) => r.length)),
    x = mk(w + 2, rows.length + 2),
    at = (i, j) => (rows[j] || "")[i] && rows[j][i] != ".";
  for (let j = -1; j <= rows.length; j++)
    for (let i = -1; i <= w; i++) {
      if (at(i, j)) x.r(i + 1, j + 1, 1, 1, map[rows[j][i]]);
      else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) x.r(i + 1, j + 1, 1, 1, bord);
    }
  const f = mk(w + 2, rows.length + 2);
  f.translate(w + 2, 0);
  f.scale(-1, 1);
  f.drawImage(x.c, 0, 0);
  x.c.flip = f.c;
  return x.c;
};
export const ell = (x, cx, cy, a, b, t, top) => {
  for (let j = -b; j <= (top ? 0 : b); j++) {
    const h = round(a * sqrt(max(0, 1 - (j * j) / b / b)));
    x.r(cx - h, cy + j, h * 2, 1, t);
  }
};
export const arch = (x, X, Y, w, h, t) => {
  x.r(X, Y, w, h, t);
  x.r(X + 1, Y - 1, w - 2, 1, t);
  if (w > 4) x.r(X + 2, Y - 2, w - 4, 1, t);
};
export const ogive = (x, cx, Y, w, h, t) => {
  for (let j = 0; j < h; j++) {
    const a = (min(1, sqrt((j + 0.6) / (w * 0.9))) * w) / 2;
    x.r(cx - a, Y + j, max(1, a * 2), 1, t);
  }
};
export const masks = (() => {
  const masks = [...Array(17)].map((_, k) => {
    const x = mk(8, 8);
    x.clearRect(0, 0, 8, 8);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++)
        if (bay(i, j) < k / 16) {
          x.fillStyle = "#000";
          x.fillRect(i * 2, j * 2, 2, 2);
        }
    return x.c;
  });
  return masks;
})();
/* Sur le calque en cours : R = rectangle, D = image, sn = position calée sur la grille du calque. */
export const sn = (v) => (fin ? Math.round(v * K) / K : Math.round(v));
export const R = (x, y, w, h, t) => {
  c.fillStyle = T[t];
  if (fin) c.fillRect(sn(x), sn(y), round(w), round(h));
  else c.fillRect(round(x), round(y), w, h);
};
export const D = (im, x, y) => c.drawImage(im, sn(x), sn(y));
export function beam(x0, y0, a, len, sp, q) {
  for (let k = 0; k < len; k += 1) {
    const w = 1 + k * sp,
      X = x0 + cos(a) * k,
      Y = y0 + sin(a) * k;
    if (Y < 0) break;
    for (let i = -w; i <= w; i++) {
      const px = round(X + i),
        py = round(Y);
      if (px >= 0 && px < W && bay(px, py) < q * (1 - k / len)) c.fillRect(px, py, 1, 1);
    }
  }
}
