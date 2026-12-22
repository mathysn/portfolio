/* Ce qui bouge dans le décor : grande roue, fontaines, torches, cygnes et péniches. */
import { W, H, QY, RY, mob, cx, ix } from "./etat";
import { rnd, R } from "./dessin";
import { wheel, fount } from "./decor";
const { sin, cos, floor, abs, PI, sqrt } = Math;
export const boats = [
  { a: "quais", x: 0.2, v: 0.1, w: 64 },
  { a: "parc", x: 0.12, v: 0.05, w: 15, c: 1 },
  { a: "parc", x: 0.3, v: 0.04, w: 12, c: 1 },
  { a: "parc", x: 0.62, v: -0.04, w: 13, c: 1 },
  { a: "hoteldieu", x: 0.3, v: 0.09, w: 60 },
  { a: "barbe", x: 0.7, v: -0.07, w: 46 },
  { a: "confluence", x: 0.6, v: -0.09, w: 58 },
];
export function live(t, pr, front) {
  const near = (k) => abs(pr - ix(k)) < 1 && ix(k) >= 0;
  if (wheel && front == (wheel.fond ? 0 : 1) && near("bellecour")) {
    const { x, y, r } = wheel,
      X = x - cx,
      a0 = t * 0.16;
    for (let q = 0; q < r * 7; q++) {
      const a = (q / (r * 7)) * 2 * PI;
      R(X + cos(a) * r, y + sin(a) * r, 1, 1, 0);
      R(X + cos(a) * (r - 4), y + sin(a) * (r - 4), 1, 1, 0);
      if (q % 3 == 0) R(X + cos(a) * (r - 2), y + sin(a) * (r - 2), 1, 1, 3);
    }
    for (let k = 0; k < 12; k++) {
      const a = a0 + (k * PI) / 6;
      for (let q = 4; q < r - 4; q += 1) R(X + cos(a) * q, y + sin(a) * q, 1, 1, k % 2 ? 1 : 0);
      const gx = X + cos(a) * r,
        gy = y + sin(a) * r;
      R(gx - 3, gy, 7, 6, 0);
      R(gx - 2, gy + 1, 5, 3, k % 2 ? 3 : 2);
    }
    for (let j = -4; j < 5; j++) R(X - sqrt(20 - j * j), y + j, 2 * sqrt(20 - j * j), 1, j % 3 ? 0 : 3);
  }
  if (front && near("terreaux") && fount) {
    const X = fount - cx;
    for (let k = 0; k < 46; k++) {
      const q = (t * 0.9 + rnd(k)) % 1,
        s = rnd(k * 3) < 0.5 ? -1 : 1,
        v = 0.4 + rnd(k * 5) * 0.6;
      R(X + s * (6 + q * 26 * v), QY - 22 - sin(q * PI) * 18 * v + q * 18, 1, k % 3 ? 1 : 2, 3);
    }
    for (let k = 0; k < (mob ? 3 : 7); k++) {
      const jx = ix("terreaux") * W - cx + W * (mob ? 0.2 + k * 0.3 : 0.44 + k * 0.085),
        h = (mob ? 6 : 9) + 4 * sin(t * 2 + k * 0.9);
      for (let j = 0; j < h; j++) if ((j + floor(t * 14)) % 4) R(jx, RY + 6 - j, 1, 1, 3);
      R(jx - 2, RY + 7, 5, 1, 2);
    }
  }
  if (front && near("theatre"))
    for (let k = 0; k < 14; k++) {
      const X = ix("theatre") * W - cx + rnd(k * 3) * W,
        y = QY + 8 + rnd(k * 7) * (H - QY - 22);
      R(X, y, 2, 3, 2);
      if (sin(t * 7 + k * 2) > -0.7) R(X, y - 2, 1, 2, 3);
    }
}
export function swan(x, y, v) {
  const s = v > 0 ? 1 : -1,
    p = (a, b, w, h, t) => R(s > 0 ? x + a : x + 14 - a - w, y + b, w, h, t);
  p(0, -1, 13, 5, 0);
  p(1, 0, 11, 3, 3);
  p(0, -3, 4, 3, 0);
  p(1, -2, 3, 3, 3);
  p(10, -9, 4, 10, 0);
  p(11, -8, 2, 9, 3);
  p(12, -9, 4, 4, 0);
  p(12, -8, 3, 2, 3);
  p(15, -7, 2, 1, 1);
  p(-5, 4, 4, 1, 3);
}
