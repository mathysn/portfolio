/* Une image : le décor sur le premier calque, les personnages sur le second. */
import {
  T,
  W,
  H,
  K,
  QY,
  RY,
  mob,
  cx,
  c,
  cv,
  fd,
  vv,
  vx,
  still,
  N,
  WAT,
  AUBE,
  OB,
  NV,
  stages,
  str_,
  ix,
  glow,
  calque,
  regler,
} from "./etat";
import { R, bay, beam, masks, mk, rnd } from "./dessin";
import { ST, f0, f1, hills, sky, street, trierFenetres, yHill } from "./decor";
import { gare, monterTGV } from "./gare";
import { boats, live, swan } from "./vie";
import { scenes } from "./scenes";
import { paintStage } from "./captures";
const { sin, floor, round, min, max, abs, ceil, PI } = Math;
let ciels = new Map(),
  collines = [],
  chantier = 0,
  buf,
  boot = 0,
  voile = 3;
/* Le ciel (9 lumières, avec ou sans aube) et les collines (jour, nuit) sont longs à dessiner : on les fait à la demande. */
const ciel = (k, aube) => {
  const cle = k + (aube ? 9 : 0);
  if (!ciels.has(cle)) ciels.set(cle, sky(k, aube));
  return ciels.get(cle);
};
const colline = (nuit) => (collines[+nuit] ??= hills(nuit));
/* La balade les prépare tous quand le navigateur a du temps libre, pour ne rien dessiner pendant un trajet. */
function preparer() {
  const ici = ++chantier,
    reste = [];
  if (N < 2) return;
  for (let k = 0; k < 9; k++) reste.push(() => ciel(k, false), () => ciel(k, true));
  reste.push(
    () => colline(false),
    () => colline(true),
  );
  const plusTard = window.requestIdleCallback ?? ((f) => setTimeout(f, 30));
  const suite = () => {
    if (ici != chantier) return;
    reste.pop()?.();
    if (reste.length) plusTard(suite);
  };
  plusTard(suite);
}
/* Redessine tout ce qui ne bouge pas. À appeler après un changement de taille. */
export function construire() {
  ciels = new Map();
  collines = [];
  preparer();
  buf = mk(W, RY);
  regler({ str_: street() });
  trierFenetres(str_);
  monterTGV();
}
/* Rideau tramé qui se lève au début, ou quand on saute loin. couleur : 0 à 3 */
export function rideau(couleur) {
  boot = 0;
  voile = couleur;
}
export function fond(n, pr, f = 1) {
  const t = n / 1000;
  const ng = glow(pr);
  c.drawImage(ciel(round(ng * 8), pr >= AUBE - 0.75), 0, 0);
  // nuages le jour, étoiles et faisceaux la nuit
  for (let i = 0; i < 8; i++) {
    const w = 30 + rnd(i) * 34,
      LW = W * 1.4 + w,
      x = ((((rnd(i * 5) * LW + t * (1.5 + rnd(i) * 2) - pr * W * f0) % LW) + LW) % LW) - w,
      y = mob
        ? pr < N - 1.6
          ? H * (0.57 + rnd(i * 7) * 0.08)
          : H * (0.24 + rnd(i * 7) * 0.04)
        : H * 0.12 + rnd(i * 7) * H * 0.28;
    if (ng > 0.6 || i > 4) continue;
    for (let k = 0; k < 5; k++) {
      const q = [0.35, 0.62, 0.86, 1, 0.8][k];
      R(x + (w - w * q) * [0.6, 0.45, 0.4, 0.5, 0.3][k], y + k * 2, w * q, 2, 3);
    }
    for (let j = 0; j < w * 0.7; j++) if (bay(floor(x) + j, floor(y) + 9) < 0.5) R(x + w * 0.1 + j, y + 9, 1, 1, 3);
  }
  if (ng > 0.3) {
    for (let i = 0; i < 60; i++)
      if (sin(t * (0.8 + rnd(i) * 2) + i) > -0.5 && rnd(i * 13) < ng)
        R(rnd(i * 3) * W, rnd(i * 11) * H * 0.42, 1, 1, i % 4 ? 2 : 3);
    c.fillStyle = T[1];
    for (let k = 0; k < 4; k++)
      beam(
        W * (0.12 + k * 0.27) - (pr - ix("terreaux")) * W,
        QY - 40,
        -PI / 2 + sin(t * 0.35 + k * 1.7) * 0.55,
        H * 0.75,
        0.075,
        0.75 * ng * max(0, 1 - abs(pr - ix("terreaux")) * 0.6),
      );
  }
  {
    const hx = -round(pr * W * f1),
      k = round(ng * 16);
    if (k < 16) c.drawImage(colline(false), hx, 0);
    if (k == 16) c.drawImage(colline(true), hx, 0);
    else if (k > 0) {
      buf.globalCompositeOperation = "copy";
      buf.drawImage(colline(true), hx, 0);
      buf.globalCompositeOperation = "destination-in";
      const pt = buf.createPattern(masks[k], "repeat");
      pt.setTransform(new DOMMatrix().scale(0.5));
      buf.imageSmoothingEnabled = false;
      buf.fillStyle = pt;
      buf.fillRect(0, 0, W, RY);
      c.drawImage(buf.c, 0, 0);
    }
  }
  // le funiculaire
  {
    const q = (sin(t * 0.22) + 1) / 2,
      ax = W * (mob ? 0.24 : 0.5),
      bx = W * (mob ? 0.48 : 0.72),
      X = ax + (bx - ax) * q,
      x = X - pr * W * f1,
      y = round(yHill(X)) - 6;
    if (x > -20 && x < W + 20) {
      R(x - 5, y - 1, 11, 8, 0);
      R(x - 4, y, 9, 6, 3);
      R(x - 3, y + 1, 2, 2, 0);
      R(x, y + 1, 2, 2, 0);
      R(x + 3, y + 1, 1, 2, 0);
      R(x - 4, y + 4, 9, 1, 1);
    }
  }
  live(t, pr, 0);
  c.drawImage(str_.c, -cx, 0);
  live(t, pr, 1);
  scenes(t, pr, 0);
  if (ng < 0.4 && pr < 1 && !mob)
    for (let i = 0; i < 5; i++) {
      const x = W * (0.52 + 0.05 * i) + sin(t * 0.3 + i) * W * 0.1 - pr * W * 0.4 + i * 7,
        y = H * (mob ? 0.42 : 0.24) + sin(t * 0.5 + i * 2) * 8 + i * 4,
        f = sin(t * 7 + i) > 0 ? 1 : 0;
      R(x - 2, y - f, 2, 1, 0);
      R(x, y, 1, 1, 0);
      R(x + 1, y - f, 2, 1, 0);
    }
  // l'eau : reflet ligne par ligne, puis trame
  for (const [a, b, kk] of WAT) {
    const x0 = max(0, round(a * W) - cx),
      x1 = min(W, round(b * W) - cx);
    if (x1 <= x0) continue;
    c.save();
    c.beginPath();
    c.rect(x0, RY, x1 - x0, H - RY);
    c.clip();
    const dn = ng > 0.5;
    for (let y = RY; y < H; y++) {
      const k = y - RY;
      if (k % 4 == 3) {
        c.fillStyle = T[dn ? 0 : 2];
        c.fillRect(0, y, W, 1);
        continue;
      }
      const src = max(0, QY - 1 - floor(k * 2.1)),
        o = round(sin(k * 0.55 + t * 2) * min(3, 0.6 + k * 0.07));
      c.drawImage(cv, 0, src, W, 1, o, y, W, 1);
      if (o) c.drawImage(cv, o > 0 ? 0 : W - 1, src, 1, 1, o > 0 ? 0 : W + o, y, abs(o), 1);
    }
    c.fillStyle = T[dn ? 0 : 1];
    for (let y = RY; y < H; y++)
      for (let x = y & 1; x < W; x += 2) if (dn || (x + y * 2) % 4 < 2) c.fillRect(x, y, 1, 1);
    R(0, RY, W, 1, 0);
    for (let i = 0; i < 34; i++) {
      const y = RY + 3 + floor(rnd(i * 3) * (H - RY - 3)),
        x =
          ((((rnd(i * 7) * W * 1.2 + t * (3 + rnd(i) * 5) - cx * (0.9 + rnd(i) * 0.3)) % (W * 1.2)) + W * 1.2) %
            (W * 1.2)) -
          10;
      R(x, y, 4 + rnd(i) * 9, 1, dn ? 1 : 3);
    }
    for (const b of boats) {
      if (b.a != kk) continue;
      b.x += (b.v / 900) * f;
      if (b.x > 1.05) b.x = -0.3;
      if (b.x < -0.35) b.x = 1.04;
      const x = (a + b.x) * W - cx,
        y = min(RY + (mob ? 9 : 15), NV.y - 8) + sin(t * 1.2 + b.w) * 0.8,
        w = b.w;
      if (x < -90 || x > W + 20) continue;
      const nn = false;
      if (b.c) {
        swan(x, y, b.v);
        continue;
      }
      R(x, y, w, 1, 0);
      for (let k = 0; k < 6; k++) R(x + k * (b.v > 0 ? 0.4 : 1.6), y + k, w - k * 2, 1, k == 1 ? 3 : 0);
      const h0 = b.v > 0 ? x + 4 : x + w - 20;
      R(h0, y - 8, 16, 8, 0);
      R(h0 + 1, y - 7, 14, 6, nn ? 1 : 3);
      for (let k = 0; k < 3; k++) R(h0 + 2 + k * 5, y - 6, 3, 3, nn ? 3 : 0);
      R(x + (b.v > 0 ? 24 : 6), y - 3, w - 32, 3, nn ? 1 : 2);
      R(x + (b.v > 0 ? 24 : 6), y - 4, w - 32, 1, 0);
      if (floor(t * 2) % 2) R(b.v > 0 ? x + w - 2 : x + 1, y - 3, 1, 1, 3);
    }
    c.restore();
  }
  // la projection
  stages.forEach((s, i) => {
    const r = ST[i],
      x = r.x - cx;
    if (x > -r.w && x < W) {
      c.fillStyle = T[3];
      const ox = mob ? W / 2 : x + r.w / 2,
        oy = QY + 1;
      if (!mob && s.s.k == "theatre") {
        for (let y = r.y + r.h + 3; y < oy; y++) {
          const q = (oy - y) / (oy - r.y - r.h),
            hw = q * r.w * 0.5;
          for (let k = -hw; k < hw; k++) {
            const X = round(ox + k);
            if (X >= 0 && X < W && bay(X, y + (floor(t * 10) % 4)) < 0.2 + 0.07 * sin(t * 9)) c.fillRect(X, y, 1, 1);
          }
        }
        R(ox - 5, oy - 5, 11, 6, 0);
        R(ox - 4, oy - 4, 9, 4, 2);
        R(ox - 1, oy - 6, 3, 2, 3);
      }
      if (abs(pr - s.sc) < 1.1) paintStage(s, n, f);
    }
  });
  if (boot < 16) {
    boot += still ? 16 : 0.5 * f;
    const k = 16 - floor(boot);
    if (k > 0) {
      c.fillStyle = T[voile];
      const q = k / 16;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bay(x, y) < q) c.fillRect(x, y, 1, 1);
    }
  }
}
export function vif(n, pr) {
  const t = n / 1000;
  vx.setTransform(1, 0, 0, 1, 0, 0);
  vx.clearRect(0, 0, vv.width, vv.height);
  vx.setTransform(K, 0, 0, K, 0, 0);
  const op = boot < 16 ? floor(boot) / 16 : 1;
  if (vv.op != op) vv.style.opacity = vv.op = op;
  calque(vx, true);
  gare(t, pr);
  scenes(t, pr, 1);
  // rien ne passe devant une capture ni devant un panneau posé au sol
  for (let i = max(0, floor(pr)); i <= min(N - 1, ceil(pr)); i++)
    for (const o of OB[i] || []) if (o.masque) c.clearRect(i * W - cx + o.x - 1, o.y - 1, o.w + 2, o.masque + 1);
  calque(fd, false);
}
