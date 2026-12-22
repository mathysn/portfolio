/* Le décor fixe : ciel, collines, bâtiments de chaque lieu. Tout est dessiné une fois par mise en page. */
import { TR, W, H, P, QY, RY, mob, SC, N, stages, ix, night } from "./etat";
import { bay, rnd, mk, ell, arch, ogive } from "./dessin";
const { sin, cos, floor, round, min, max, abs, PI, hypot, sqrt, ceil } = Math;
export let wins = [],
  ST = [],
  wheel = null,
  fount = null,
  statue = null;
export const f0 = 0.2,
  f1 = 0.5;
export function sky(k, dawn) {
  const w = W,
    h = RY,
    x = mk(w, h),
    im = x.createImageData(w, h),
    n = k / 8;
  const sx = W * (dawn ? 0.84 : mob ? 0.7 : 0.82),
    sy = dawn ? QY - (mob ? 74 : 58) : QY - (mob ? 84 : 98),
    sr = mob ? 24 : 36;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const q = j / h,
        ni = q * q * 1.25 - 0.05;
      let dv = 2 + max(0, q - (dawn ? 0.3 : mob ? 0.56 : 0.5)) * 1.5;
      const d = hypot(i - sx, j - sy);
      if (d < sr + 26) dv = max(dv, 2 + 0.95 * (1 - (d - sr) / 26));
      let v = dv * (1 - n) + ni * n;
      if (d < sr && n < 0.8) v = 3 - n * 2;
      const o = (j * w + i) * 4,
        t = max(0, min(3, floor(v + bay(i, j) - 0.03)));
      im.data.set(TR[t], o);
      im.data[o + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  return x.c;
}
/* ---------- Fourvière, la Croix-Rousse, la Part-Dieu ---------- */
function basilica(x, X, Y, n) {
  const a = n ? 2 : 3,
    b = n ? 1 : 2,
    o = 0;
  x.r(X - 15, Y - 18, 30, 20, o);
  x.r(X - 14, Y - 17, 28, 19, a);
  x.d(X + 2, Y - 17, 12, 19, b, 0.5);
  for (let k = 0; k < 5; k++) {
    x.r(X - 12 + k * 5, Y - 9, 3, 8, o);
    x.r(X - 11 + k * 5, Y - 10, 1, 1, o);
  }
  x.r(X - 14, Y - 13, 28, 1, b);
  for (let k = 0; k < 8; k++) x.r(X - 8 + k, Y - 19 - k * 0.7, 16 - k * 2, 1, k % 2 ? a : o);
  x.r(X - 1, Y - 29, 2, 5, o);
  for (const [dx, hh] of [
    [-20, 32],
    [13, 32],
    [-13, 25],
    [8, 25],
  ]) {
    x.r(X + dx, Y - hh, 8, hh + 2, o);
    x.r(X + dx + 1, Y - hh + 1, 6, hh + 1, a);
    x.r(X + dx + 5, Y - hh + 1, 2, hh + 1, b);
    x.r(X + dx - 1, Y - hh - 2, 10, 3, o);
    x.r(X + dx, Y - hh - 4, 2, 2, o);
    x.r(X + dx + 3, Y - hh - 4, 2, 2, o);
    x.r(X + dx + 6, Y - hh - 4, 2, 2, o);
    x.r(X + dx + 3, Y - hh + 5, 2, 6, o);
    x.r(X + dx + 1, Y - hh + 14, 6, 1, o);
  }
}
function tower(x, X, Y, h) {
  for (let k = 0; k < h; k++) {
    const q = k / h,
      w = round(1 + q * q * 9),
      y = Y - h + k;
    x.r(X - w / 2, y, 1, 1, 0);
    x.r(X + w / 2, y, 1, 1, 0);
    if (k % 5 == 0) x.r(X - w / 2, y, w + 1, 1, 0);
    else if (w > 3) x.r(X - w / 2 + ((k % 5) * w) / 5, y, 1, 1, 0);
  }
  x.r(X, Y - h - 8, 1, 8, 0);
  x.r(X - 2, Y - h * 0.62, 5, 2, 0);
}
function houses(x, x0, x1, yAt, dens, n0) {
  for (let i = 0; i < dens; i++) {
    const X = x0 + (x1 - x0) * rnd(i * 3 + x0),
      w = 6 + floor(rnd(i * 7) * 7),
      h = 5 + floor(rnd(i * 5) * 8),
      n = n0,
      Y = yAt(X) + 4 + rnd(i * 9) * 26;
    x.r(X - 1, Y - h - 1, w + 2, h + 2, 0);
    x.r(X, Y - h, w, h, n ? 1 : 3);
    if (!n) x.r(X + w - 2, Y - h, 2, h, 2);
    x.r(X - 1, Y - h - 2, w + 2, 2, n ? 0 : 1);
    for (let a = 1; a < w - 1; a += 3)
      for (let b = 2; b < h - 1; b += 4) x.r(X + a, Y - h + b, 1, 2, n ? (rnd(i + a * b) > 0.45 ? 3 : 0) : 0);
  }
}
export let yHill = () => 0;
export function hills(NN) {
  const w = ceil(W * (1 + (N - 1) * f1)),
    x = mk(w, RY),
    pk = mob ? 0.6 : 0.79,
    base = QY - 20;
  // [centre, demi-largeur, hauteur] en largeurs d'écran : Fourvière, la Croix-Rousse, Fourvière vue du théâtre, les Monts d'Or
  const at = (k, d) => {
      const i = ix(k);
      return i < 0 ? -9 : i * 0.5 + d;
    },
    cr = at("croix", 0.45),
    // seul derrière un titre, le théâtre garde la Fourvière du fond : pas deux basiliques
    th = N > 1 ? at("theatre", 0.5) : -9,
    pd = at("partdieu", 0.35),
    co = at("confluence", 0.62),
    B = [
      [pk, mob ? 0.62 : 0.44, mob ? 0.135 : 0.35],
      [at("bellecour", 0.55), 0.5, 0.16],
      [cr, 0.5, mob ? 0.2 : 0.36],
      [th, 0.6, mob ? 0.3 : 0.42],
      [pd, 0.5, 0.13],
      [co + 0.13, 0.5, 0.13],
    ];
  const yA = (X) => {
    let v = base + 16;
    for (const [a, b, h] of B) v -= max(0, cos(max(-1.57, min(1.57, ((X / W - a) / b) * 1.3)))) * H * h;
    return v + sin(X * 0.09) * 1.5;
  };
  yHill = yA;
  for (let i = 0; i < w; i++) {
    const n = NN,
      y = round(yA(i));
    x.r(i, y, 1, RY - y, n ? 0 : 1);
    for (let j = y; j < RY; j++) {
      const v = sin(i * 0.35 + sin(j * 0.5) * 2) + sin(j * 0.6 + i * 0.12);
      if (v > 1) x.r(i, j, 1, 1, n ? 1 : 0);
      else if (!n && v < -1.35) x.r(i, j, 1, 1, 2);
    }
  }
  houses(x, W * (pk - 0.4), W * (pk + 0.42), yA, mob ? 12 : 30, NN);
  const bl = at("bellecour", 0.55);
  houses(x, W * (bl - 0.4), W * (bl + 0.15), yA, mob ? 14 : 34, NN);
  houses(x, W * (cr - 0.4), W * (cr + 0.5), yA, mob ? 26 : 64, NN);
  houses(x, W * (co - 0.2), W * (co + 0.4), yA, mob ? 8 : 18, NN);
  basilica(x, round(W * pk), round(yA(W * pk)) + 3, NN);
  tower(x, round(W * pk + (mob ? 33 : 52)), round(yA(W * pk + 50)) + 3, 44);
  {
    const X = round(W * (th + (mob ? 0.12 : 0)));
    basilica(x, X, round(yA(X)) + 3, NN);
  }
  // la Part-Dieu au loin, derrière la Confluence
  if (!mob)
    for (const [dx, ww, hh, k] of [
      [-30, 10, 34, 0],
      [-14, 10, 58, 1],
      [2, 13, 50, 2],
      [22, 14, 28, 0],
    ]) {
      const X = round(W * co + dx),
        Y = base + 18;
      x.r(X - 1, Y - hh - 1, ww + 2, hh + 2, 0);
      x.r(X, Y - hh, ww, hh, NN ? 1 : 2);
      x.r(X + ww - 3, Y - hh, 3, hh, NN ? 0 : 1);
      if (k == 2) for (let j = 0; j < 9; j++) x.r(X + j * 0.7, Y - hh - 1 - j, max(1, ww - j * 1.4), 1, 0);
      if (k == 1) {
        for (let j = 0; j < 6; j++) x.r(X + j * 1.4, Y - hh - 1 - j, max(1, ww - j * 1.4), 1, 0);
        x.r(X + ww - 2, Y - hh - 15, 1, 10, 0);
      }
    }
  return x.c;
}
/* ---------- les façades du quai ---------- */
function facade(x, X, w, h, n, s) {
  const wall = n ? (s % 2 ? 1 : 0) : s % 3 ? 3 : 2,
    line = n && !(s % 2) ? 1 : 0,
    sh = n ? 0 : wall == 3 ? 2 : 1,
    Y = QY - h;
  x.r(X, Y, w, h, line);
  x.r(X + 1, Y + 1, w - 1, h - 1, wall);
  if (!n) x.d(X + w - 7, Y + 1, 7, h - 1, sh, 0.5);
  x.r(X - 1, Y - 3, w + 2, 3, 0);
  for (let k = 0; k < 7; k++) x.r(X + k, Y - 4 - k, w - k * 2, 1, n ? (k % 2 ? 0 : 1) : k % 2 ? 1 : 0);
  for (let k = 0; k < 2; k++) {
    const cx = X + 5 + floor(rnd(s + k * 3) * (w - 14));
    x.r(cx, Y - 16, 5, 8, 0);
    x.r(cx + 1, Y - 15, 3, 6, n ? 1 : 2);
    x.r(cx, Y - 17, 1, 1, 0);
    x.r(cx + 3, Y - 18, 1, 2, 0);
  }
  const cols = max(2, floor((w - 4) / 10)),
    gx = (w - cols * 5) / (cols + 1);
  for (let r = 0; r * 15 < h - 28; r++)
    for (let q = 0; q < cols; q++) {
      const wx = round(X + gx + q * (5 + gx)),
        wy = Y + 6 + r * 15,
        on = n && rnd(s * 31 + r * 7 + q) > 0.55;
      wins.push({ x: wx, y: wy, n, on, wall });
      win(x, wx, wy, n, on, wall);
    }
  x.r(X, QY - 17, w, 1, 0);
  for (let q = 0; q < cols; q++) {
    const wx = round(X + gx + q * (5 + gx)) - 1;
    x.r(wx, QY - 11, 7, 11, 0);
    x.r(wx + 1, QY - 13, 5, 2, 0);
    if (n && rnd(s + q) > 0.4) {
      x.r(wx + 1, QY - 10, 5, 9, 2);
      x.r(wx + 1, QY - 12, 5, 2, 2);
    }
  }
}
export function win(x, X, Y, n, on, wall) {
  x.r(X - 2, Y, 9, 9, n ? (wall ? 0 : 1) : 1);
  x.r(X, Y, 5, 9, 0);
  if (on) {
    x.r(X, Y, 5, 9, 3);
    x.r(X + 2, Y, 1, 9, 2);
    x.r(X, Y + 4, 5, 1, 2);
  } else if (!n) {
    x.r(X, Y, 2, 4, 2);
    x.r(X - 2, Y, 2, 9, 1);
    x.r(X + 5, Y, 2, 9, 1);
  }
  x.r(X - 2, Y + 9, 9, 1, 0);
}
function fill(x, a, b, lo, hi, n, s) {
  for (let X = a; X < b; s++) {
    const w = min(b - X, 26 + floor(rnd(s * 3) * 18));
    if (w < 18) {
      facade(x, X, b - X, lo, n, s);
      break;
    }
    const ww = b - X - w < 18 ? b - X : w;
    facade(x, X, ww, lo + floor(rnd(s * 5) * (hi - lo)), n, s);
    X += ww;
  }
}
// sols : pavés, gravier, dalles
function ground(x, a, b, kind, n) {
  const l = n ? 0 : 2,
    k = n ? 1 : 1;
  x.r(a, QY, b - a, H - QY, l);
  x.r(a, QY, b - a, 1, 0);
  x.r(a, QY + 1, b - a, 2, n ? 1 : 3);
  x.r(a, QY + 3, b - a, 1, 0);
  if (kind == "pave")
    for (let j = 0, y = QY + 6; y < H; j++, y += 4 + floor(j * 0.6))
      for (let i = a + (j % 2) * 5; i < b; i += 10 + j) x.r(i, y, 6 + floor(j * 0.6), 1, k);
  if (kind == "gravier") {
    x.d(a, QY + 4, b - a, H - QY - 4, n ? 1 : 3, 0.25);
    for (let i = 0; i < (b - a) * 0.6; i++) x.r(a + rnd(i) * (b - a), QY + 6 + rnd(i * 3) * (H - QY - 8), 2, 1, k);
  }
  if (kind == "dalle")
    for (let j = 0, y = QY + 9; y < H; j++, y += 7 + j * 3) {
      x.r(a, y, b - a, 1, k);
      for (let i = a + (j % 2) * 12; i < b; i += 24 + j * 6) x.r(i, y, 1, 7 + j * 3, k);
    }
  if (kind == "rail") {
    for (const y of [QY + 11, QY + 22]) {
      for (let i = a; i < b; i += 8) x.r(i, y - 1, 5, 5, k);
      x.r(a, y, b - a, 1, 0);
      x.r(a, y + 3, b - a, 1, 0);
    }
  }
}
function lamp(x, i, n) {
  x.r(i, QY - 26, 1, 26, n ? 3 : 0);
  x.r(i - 1, QY - 2, 3, 2, n ? 3 : 0);
  x.r(i - 2, QY - 31, 5, 5, 0);
  x.r(i - 1, QY - 30, 3, 3, n ? 3 : 2);
  x.r(i - 3, QY - 32, 7, 1, 0);
  if (n)
    for (let j = -9; j < 10; j++)
      for (let k = -9; k < 10; k++)
        if (hypot(j, k) < 9 && hypot(j, k) > 3.5 && bay(i + j, QY - 28 + k) < 0.28) x.r(i + j, QY - 28 + k, 1, 1, 3);
}

/* 1. la cathédrale Saint-Jean, un bouchon, la Tour Rose */
function saintJean(x, C) {
  const Y = QY,
    a = 3,
    b = 2;
  for (const s of [-1, 1]) {
    const X = C + (s < 0 ? -49 : 23);
    x.r(X, Y - 84, 26, 84, 0);
    x.r(X + 1, Y - 83, 24, 83, a);
    x.d(X + 17, Y - 83, 8, 83, b, 0.6);
    for (const y of [84, 62, 40]) (x.r(X - 1, Y - y - 2, 28, 3, 0), x.r(X, Y - y - 1, 26, 1, b));
    for (let k = 0; k < 7; k++) x.r(X + k * 4, Y - 89, 2, 3, 0);
    for (const q of [8, 18]) {
      ogive(x, X + q, Y - 80, 6, 16, 0);
      ogive(x, X + q, Y - 57, 5, 13, 0);
    }
    ogive(x, X + 13, Y - 29, 17, 29, 0);
    ogive(x, X + 13, Y - 25, 11, 25, 1);
    ogive(x, X + 13, Y - 18, 7, 18, 0);
  }
  for (let k = 0; k < 24; k++) {
    const w = (24 - k) * 2;
    x.r(C - w / 2 - 1, Y - 74 - k, w + 2, 1, 0);
    if (k < 22) x.r(C - w / 2 + 1, Y - 74 - k, max(1, w - 2), 1, a);
  }
  x.r(C - 1, Y - 106, 2, 9, 0);
  x.r(C - 3, Y - 103, 6, 1, 0);
  x.r(C - 24, Y - 74, 48, 74, 0);
  x.r(C - 23, Y - 73, 46, 73, a);
  x.d(C + 10, Y - 73, 13, 73, b, 0.45);
  ell(x, C, Y - 56, 14, 14, 0);
  ell(x, C, Y - 56, 12, 12, 2);
  for (let k = 0; k < 12; k++)
    for (let q = 3; q < 12; q++) x.r(C + cos((k * PI) / 6) * q, Y - 56 + sin((k * PI) / 6) * q, 1, 1, 0);
  ell(x, C, Y - 56, 3, 3, 3);
  x.r(C - 24, Y - 39, 48, 2, 0);
  ogive(x, C, Y - 36, 26, 36, 0);
  ogive(x, C, Y - 32, 20, 32, 1);
  ogive(x, C, Y - 26, 13, 26, 0);
  x.r(C, Y - 20, 1, 20, 2);
  for (let k = 0; k < 3; k++) x.r(C - 52 - k * 2, Y - 3 + k * 1.5, 104 + k * 4, 2, k % 2 ? 0 : 3);
}
function tourRose(x, X) {
  const Y = QY - 104;
  x.r(X, Y, 24, 104, 0);
  x.r(X + 1, Y + 1, 22, 103, 2);
  x.d(X + 13, Y + 1, 10, 103, 1, 0.6);
  for (let k = 0; k < 9; k++) x.r(X - 2 + k, Y - 1 - k, 28 - k * 2, 1, k % 2 ? 1 : 0);
  x.r(X + 11, Y - 15, 2, 6, 0);
  for (let k = 0; k < 5; k++) {
    const y = Y + 8 + k * 19;
    for (let i = 0; i < 20; i += 1) x.r(X + 2 + i, y + 12 - floor(i / 2.4), 1, 1, 0);
    arch(x, X + 4, y, 5, 9, 0);
    arch(x, X + 14, y - 3, 5, 9, 0);
  }
}
function bouchon(x, X, w) {
  facade(x, X, w, 84, 0, 6);
  x.r(X + 1, QY - 26, w - 2, 26, 1);
  x.r(X + 3, QY - 17, w - 6, 17, 0);
  for (let i = 0; i < w - 6; i += 4) x.r(X + 3 + i, QY - 24 + (i % 8 ? 1 : 0), 4, 7, i % 8 ? 3 : 1);
  x.r(X - 1, QY - 26, w + 2, 2, 0);
  x.r(X + 5, QY - 15, w - 20, 9, 3);
  for (let i = 0; i < w - 20; i += 2)
    for (let j = 0; j < 4; j += 2) x.r(X + 5 + i + (j % 4 ? 1 : 0), QY - 10 + j, 1, 1, 1);
  x.r(X + w - 13, QY - 15, 8, 15, 2);
  const tx = X + w + 7;
  x.r(tx, QY - 9, 12, 2, 3);
  x.r(tx - 1, QY - 10, 14, 1, 0);
  x.r(tx + 1, QY - 7, 10, 3, 3);
  for (let i = 0; i < 10; i += 2) x.r(tx + 1 + i, QY - 7 + (i % 4 ? 1 : 0), 1, 2, 1);
  x.r(tx + 5, QY - 4, 2, 4, 0);
  x.r(tx + 4, QY - 14, 2, 4, 0);
  x.r(tx + 8, QY - 12, 2, 2, 0);
}

/* 2. Bellecour : Louis XIV et la grande roue */
function louis(x, C) {
  statue = C;
  const Y = QY - 24;
  x.r(C - 13, Y - 5, 26, 29, 0);
  x.r(C - 12, Y - 4, 24, 28, 3);
  x.d(C + 4, Y - 4, 8, 28, 1, 0.5);
  x.r(C - 17, QY - 4, 34, 4, 0);
  x.r(C - 16, QY - 3, 32, 2, 3);
  x.r(C - 15, Y - 5, 30, 5, 0);
  x.r(C - 14, Y - 4, 28, 3, 3);
  x.r(C - 11, Y - 29, 22, 24, 0);
  x.r(C - 10, Y - 28, 20, 23, 3);
  x.d(C + 3, Y - 28, 7, 23, 1, 0.5);
  x.r(C - 13, Y - 31, 26, 3, 0);
  const h = [
    "......................oo..",
    ".........oo..........oooo.",
    ".........ooo........oooooo",
    "..........oo.......ooooo..",
    ".........oooo.....ooooo...",
    ".o.......ooooooo.ooooo....",
    "oo.......oooo.oooooooo....",
    "ooo...oooooooooooooooo....",
    "oooooooooooooooooooooo....",
    ".oo.ooooooooooooooooo.oo..",
    ".oo.oooooooooooooooooooooo",
    ".o..ooooooooooooooooo...oo",
    "...oooooo.oo...oooo....oo.",
    "...ooo.oo.oo....ooo.......",
    "..ooo...oo......oo........",
    "..oo.....oo.....oo........",
    "..oo.....oo.....oo........",
    "...oo....oo.....ooo.......",
  ];
  h.forEach((r, j) => [...r].forEach((q, i) => q == "o" && x.r(C - 13 + i, Y - 31 - 18 + j, 1, 1, 0)));
}

/* 3. le parc : la grande serre et les girafes */
function serre(x, X, Y, w, h, dome) {
  x.r(X, Y, w, h, 0);
  x.r(X + 1, Y + 1, w - 2, h - 1, 2);
  const C = X + w / 2,
    a = dome[0],
    b = dome[1];
  ell(x, C, Y, a + 1, b + 1, 0, 1);
  ell(x, C, Y, a - 1, b - 1, 3, 1);
  for (let k = -4; k <= 4; k++)
    for (let j = 0; j < b; j++) {
      const u = sqrt(max(0, 1 - (j / b) ** 2));
      x.r(C + (k / 4.6) * a * u, Y - j, 1, 1, 1);
    }
  for (const q of [0.35, 0.68]) {
    const hw = a * sqrt(1 - q * q);
    x.r(C - hw, Y - b * q, hw * 2, 1, 1);
  }
  x.r(C - 4, Y - b - 4, 8, 4, 0);
  x.r(C - 3, Y - b - 3, 6, 3, 2);
  x.r(C, Y - b - 9, 1, 5, 0);
  for (const s of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const x0 = C + s * (a + 1),
        len = w / 2 - a - 1;
      if (len > 4) x.r(s > 0 ? x0 : x0 - len + j * 2, Y - j, max(1, len - j * 2), 1, j == 6 ? 0 : 3);
    }
  x.r(X - 2, Y - 1, w + 4, 2, 0);
}
function panes(x, X, Y, w, h) {
  x.r(X, Y, w, h, 3);
  for (let i = 0; i < w; i += 6) x.r(X + i, Y, 1, h, 1);
  x.r(X, Y + floor(h / 2), w, 1, 1);
  for (let i = 2; i < w - 3; i += 7) {
    const k = 3 + floor(rnd(i) * h * 0.6);
    for (let j = 0; j < k; j++) x.r(X + i + (j % 3) - 1, Y + h - j, 2 + (j % 2), 1, j % 2 ? 1 : 0);
  }
}
function girafe(x, X, s, h) {
  const p = (a, b, w, q, t) => x.r(X + (s > 0 ? a : -a - w), QY - b, w, q, t);
  p(0, 24, 2, 24, 0);
  p(5, 24, 2, 24, 0);
  p(13, 24, 2, 24, 0);
  p(17, 24, 2, 24, 0);
  p(-1, 36, 21, 14, 0);
  p(0, 35, 19, 12, 3);
  p(1, 23, 1, 20, 3);
  p(14, 23, 1, 20, 3);
  for (const [a, b] of [
    [2, 34],
    [7, 33],
    [12, 34],
    [4, 29],
    [10, 29],
    [15, 30],
  ])
    p(a, b, 3, 3, 1);
  p(-3, 35, 2, 10, 0);
  for (let j = 0; j < h; j++) {
    const u = floor(j * 0.28);
    p(15 + u, 36 + j, 6, 1, 0);
    p(16 + u, 36 + j, 4, 1, 3);
    if (j % 5 < 2) p(17 + u + (j % 2), 36 + j, 2, 1, 1);
  }
  const u = floor(h * 0.28);
  p(15 + u, 41 + h, 13, 6, 0);
  p(16 + u, 40 + h, 11, 4, 3);
  p(24 + u, 39 + h, 3, 2, 1);
  p(20 + u, 40 + h, 1, 1, 0);
  p(16 + u, 45 + h, 1, 4, 0);
  p(19 + u, 45 + h, 1, 4, 0);
  p(13 + u, 41 + h, 3, 2, 0);
}
export function gros(x, X, r, g) {
  for (const [dx, dy, q] of [
    [0, -r * 1.7, r],
    [-r * 0.8, -r * 1.1, r * 0.75],
    [r * 0.8, -r * 1.15, r * 0.8],
  ])
    for (let j = -q; j <= q; j++)
      for (let i = -q; i <= q; i++)
        if (i * i + j * j <= q * q + rnd(floor(i) * 3 + floor(j) * 7) * q) {
          const l = (-i * 0.5 - j) / q + (rnd(floor((i + 40) / 3) * 7 + floor((j + 40) / 2) * 3 + X) - 0.5) * 1.1;
          x.r(X + dx + i, QY + dy + j, 1, 1, l > 0.4 ? g : l < -0.5 ? 0 : 1);
        }
  x.r(X - 2, QY - r * 0.8, 4, r * 0.8, 0);
}

/* 4. les pentes de la Croix-Rousse : immeubles de canuts et montée */
function canut(x, X, w, h, s) {
  const Y = QY - h,
    wall = s % 2 ? 3 : 2;
  x.r(X, Y, w, h, 0);
  x.r(X + 1, Y + 1, w - 2, h - 1, wall);
  x.d(X + w - 8, Y + 1, 7, h - 1, wall == 3 ? 2 : 1, 0.5);
  x.r(X - 1, Y - 3, w + 2, 3, 0);
  for (let k = 0; k < 4; k++) x.r(X + k, Y - 4 - k, w - k * 2, 1, k % 2 ? 1 : 0);
  x.r(X + 5, Y - 13, 4, 7, 0);
  x.r(X + w - 10, Y - 12, 5, 6, 0);
  const c = floor((w - 4) / 9);
  for (let f = 0; f * 19 < h - 24; f++)
    for (let q = 0; q < c; q++) {
      const wx = round(X + 3 + (q * (w - 6)) / c + 1),
        wy = Y + 5 + f * 19;
      x.r(wx, wy, 5, 14, 0);
      x.r(wx + 1, wy + 1, 1, 6, 2);
      x.r(wx + 2, wy, 1, 14, 1);
      if (rnd(s * 17 + f * 5 + q) > 0.5) {
        x.r(wx, wy, 5, 14, 3);
        x.r(wx + 2, wy, 1, 14, 1);
        x.r(wx, wy + 5, 5, 1, 1);
        x.r(wx, wy + 10, 5, 1, 1);
        x.r(wx - 1, wy - 1, 7, 1, 0);
        x.r(wx - 1, wy, 1, 14, 0);
        x.r(wx + 5, wy, 1, 14, 0);
      }
      x.r(wx - 1, wy + 14, 7, 1, 0);
    }
  for (let q = 0; q < c; q += 2) {
    const wx = round(X + 3 + (q * (w - 6)) / c);
    arch(x, wx, QY - 13, 8, 13, 0);
  }
}
function montee(x, C, w, h) {
  x.r(C - w / 2, QY - h, w, h, 1);
  for (let j = 0; j < h; j += 1) {
    const q = j / h,
      ww = round(w * (1 - q * 0.62));
    x.r(C - ww / 2, QY - 1 - j, ww, 1, j % 4 == 0 ? 0 : j % 4 == 1 ? 2 : 3);
  }
  const W2 = w * 0.38;
  x.r(C - W2 / 2 - 4, QY - h - 24, W2 + 8, 24, 0);
  x.r(C - W2 / 2 - 3, QY - h - 23, W2 + 6, 23, 2);
  for (const k of [-1, 1]) x.r(C + k * 5 - 2, QY - h - 18, 4, 9, 3);
  arch(x, C - 3, QY - h - 8, 6, 8, 0);
  x.r(C - W2 / 2 - 6, QY - h - 26, W2 + 12, 3, 0);
  x.r(C, QY - h, 1, h, 0);
  for (let j = 0; j < h; j += 9) x.r(C - 1, QY - j - 5, 3, 1, 0);
  for (const s of [-1, 1])
    for (let j = 0; j < h; j += 2) {
      const q = j / h;
      x.r(C + (s * w * (1 - q * 0.62)) / 2, QY - j - 7, 1, 7, 0);
    }
}

/* 5. les Terreaux : l'hôtel de ville et la fontaine Bartholdi, le 8 décembre */
function hotelDeVille(x, C, w) {
  const X = round(C - w / 2),
    h = mob ? 62 : 70,
    Y = QY - h;
  x.r(X, Y, w, h, 0);
  x.r(X + 1, Y + 1, w - 2, h, 1);
  for (const s of [0, 1]) {
    const a = s ? X + w - 24 : X;
    x.r(a - 1, Y - 9, 26, h + 9, 0);
    x.r(a, Y - 8, 24, h + 9, 1);
    for (let k = 0; k < 13; k++) x.r(a - 1 + k * 0.8, Y - 10 - k, 26 - k * 1.6, 1, k % 4 ? 1 : 0);
    x.r(a + 11, Y - 28, 2, 6, 3);
  }
  x.r(X - 2, Y - 2, w + 4, 2, 3);
  x.r(X, QY - 26, w, 1, 3);
  const cT = 22;
  x.r(C - cT / 2 - 1, Y - 32, cT + 2, 34, 0);
  x.r(C - cT / 2, Y - 31, cT, 33, 1);
  x.r(C - cT / 2 - 2, Y - 34, cT + 4, 3, 3);
  ell(x, C, Y - 20, 8, 8, 0);
  ell(x, C, Y - 20, 7, 7, 3);
  x.r(C, Y - 25, 1, 6, 0);
  x.r(C, Y - 20, 4, 1, 0);
  for (let k = 0; k < 14; k++) {
    const a = cT * 0.5 * sqrt(1 - (k / 14) ** 2);
    x.r(C - a, Y - 35 - k, a * 2, 1, k % 4 ? 1 : 2);
  }
  x.r(C - 1, Y - 56, 2, 8, 3);
  arch(x, C - 7, Y + 9, 14, 20, 0);
  x.r(C - 1, Y + 12, 3, 14, 3);
  x.r(C - 5, Y + 17, 7, 3, 3); // Henri IV
  const c = floor((w - 6) / 11);
  for (let q = 0; q < c; q++) {
    const wx = round(X + 4 + (q * (w - 8)) / c);
    if (abs(wx + 3 - C) < 11) continue;
    for (const [y, k] of [
      [Y + 6, 14],
      [Y + 27, 12],
    ]) {
      arch(x, wx, y + 1, 6, k, 0);
      const on = rnd(q * 3 + k) > 0.35;
      if (on) (x.r(wx + 1, y + 2, 4, k - 2, 3), x.r(wx + 3, y + 2, 1, k - 2, 1));
      x.r(wx - 1, y + k + 1, 8, 1, 0);
      for (let i = 0; i < 7; i += 3) {
        x.r(wx - 1 + i, y + k - 1, 1, 2, 3);
      }
    }
    arch(x, wx - 1, QY - 13, 8, 13, 0);
    if (q % 2) x.r(wx + 1, QY - 11, 4, 11, 2);
  }
  arch(x, C - 6, QY - 20, 12, 20, 0);
  arch(x, C - 4, QY - 17, 8, 17, 3);
}
function bartholdi(x, C) {
  const Y = QY + 1;
  x.r(C - 32, Y - 5, 64, 6, 0);
  x.r(C - 31, Y - 4, 62, 3, 3);
  x.r(C - 24, Y - 11, 48, 6, 0);
  x.r(C - 23, Y - 10, 46, 4, 2);
  const ch = [
    "..............oo.....",
    ".............oooo....",
    ".o...........ooooo...",
    "..o.........oooo.oo..",
    "..oo...oooooooo......",
    ".ooooooooooooo.......",
    ".ooooooooooooooo.....",
    ".oooooooooooo..oo....",
    "oo.oo....oooo...oo...",
    "o..oo......oo....o...",
  ];
  for (const [dx, s, dy] of [
    [-26, -1, 0],
    [-16, -1, -3],
    [16, 1, -3],
    [26, 1, 0],
  ])
    ch.forEach((r, j) =>
      [...r].forEach((q, i) => {
        if (q == "o") {
          const X = C + dx + (s > 0 ? i - 10 : 10 - i);
          x.r(X, Y - 20 + dy + j, 1, 1, i % 5 == 1 ? 2 : 3);
        }
      }),
    );
  x.r(C - 8, Y - 26, 16, 15, 0);
  x.r(C - 7, Y - 25, 14, 13, 3);
  ell(x, C - 6, Y - 12, 5, 5, 0);
  ell(x, C - 6, Y - 12, 3, 3, 3);
  ell(x, C + 6, Y - 12, 5, 5, 0);
  ell(x, C + 6, Y - 12, 3, 3, 3);
  x.r(C - 3, Y - 37, 7, 12, 0);
  x.r(C - 2, Y - 36, 5, 11, 3);
  x.r(C - 2, Y - 43, 5, 6, 0);
  x.r(C - 1, Y - 42, 3, 4, 3);
  x.r(C + 3, Y - 34, 7, 2, 3);
  fount = C;
}

/* 6. le théâtre antique de Fourvière */
function theatre(x, a, C, rx, ry) {
  for (let i = a; i < a + W; i++)
    for (let j = QY - ry; j < QY; j++) {
      if (j < 0) continue;
      const u = (i - C) / rx,
        v = (QY - j) / ry,
        d = hypot(u, v);
      if (d > 1 || d < 0.24) continue;
      const q = ((d - 0.24) / 0.76) * 13,
        f = q % 1,
        k = floor(q),
        an = Math.atan2(v, u),
        st = abs((((an / PI) * 7) % 1) - 0.5) < 0.035;
      let tn = f < 0.22 ? 0 : f < 0.42 ? 2 : 1;
      if (k == 6) tn = f < 0.5 ? 0 : 1;
      if (st) tn = f < 0.3 ? 1 : 3;
      if (rnd(floor(i / 3) * 7 + floor(j / 2) * 13) > 0.965) tn = tn ? 0 : 1;
      x.r(i, j, 1, 1, tn);
    }
  for (let i = a; i < a + W; i++) {
    const d = (i - C) / rx;
    if (abs(d) < 1) {
      const y = QY - ry * sqrt(1 - d * d);
      if (rnd(floor(i / 6)) > 0.45) x.r(i, y - 3, 1, 3, 1);
      x.r(i, y - 1, 1, 1, 0);
    }
  }
}
function colonne(x, X, h, w = 6) {
  x.r(X - 1, QY - h, w + 2, h, 0);
  x.r(X, QY - h, w, h, 3);
  for (let i = 1; i < w; i += 2) x.r(X + i, QY - h + 3, 1, h - 5, i > w / 2 ? 1 : 2);
  x.r(X - 2, QY - 3, w + 4, 3, 0);
  x.r(X - 1, QY - 2, w + 2, 2, 2);
  if (rnd(X) > 0.4) {
    x.r(X - 2, QY - h - 3, w + 4, 4, 0);
    x.r(X - 1, QY - h - 2, w + 2, 2, 3);
  } else {
    x.r(X, QY - h - 1, 2, 2, 3);
    x.r(X + 4, QY - h, 2, 2, 0);
  }
}

/* 7. la Part-Dieu : le Crayon, Incity, la gare */
function crayon(x, C, h) {
  const w = 30,
    Y = QY - h;
  for (let i = 0; i < w; i++) {
    const q = i / w,
      t = q < 0.18 ? 2 : q < 0.55 ? 3 : q < 0.8 ? 2 : 1;
    x.r(C - w / 2 + i, Y, 1, h, t);
  }
  x.r(C - w / 2 - 1, Y, 1, h, 0);
  x.r(C + w / 2, Y, 1, h, 0);
  for (let j = 4; j < h - 14; j += 5)
    for (let i = 2; i < w - 2; i += 3) x.r(C - w / 2 + i, Y + j, 2, 3, i / w < 0.2 || i / w > 0.75 ? 0 : 1);
  x.r(C - w / 2 - 1, Y - 2, w + 2, 3, 0);
  for (let k = 0; k < 24; k++) {
    const a = ((24 - k) / 24) * (w / 2);
    x.r(C - a - 1, Y - 3 - k, a * 2 + 2, 1, 0);
    if (k < 22) {
      x.r(C - a, Y - 3 - k, a * 2, 1, 2);
      x.r(C - a * 0.4, Y - 3 - k, max(1, a * 0.7), 1, 3);
      x.r(C + a * 0.45, Y - 3 - k, max(1, a * 0.5), 1, 1);
    }
  }
  x.r(C - w / 2 - 4, QY - 9, w + 8, 9, 0);
  for (let i = 0; i < w + 4; i += 6) x.r(C - w / 2 - 2 + i, QY - 7, 4, 7, 2);
}
function incity(x, X, w, h) {
  const Y = QY - h;
  for (let j = -14; j < 0; j++) {
    const q = (14 + j) / 14;
    x.r(X + w * (1 - q) * 0.8 - 1, Y + j, w - w * (1 - q) * 0.8 + 2, 1, 0);
    if (j > -13) x.r(X + w * (1 - q) * 0.8, Y + j, w - w * (1 - q) * 0.8, 1, 2);
  }
  x.r(X - 1, Y, w + 2, h, 0);
  x.r(X, Y, w, h, 3);
  x.d(X + w * 0.55, Y, round(w * 0.45), h, 1, 0.6);
  for (let j = 2; j < h - 4; j += 4) x.r(X, Y + j, w, 1, 1);
  for (let i = 4; i < w; i += 5) x.r(X + i, Y, 1, h, 2);
  x.r(X + w - 3, Y - 38, 1, 26, 0);
  x.r(X + w - 4, Y - 22, 3, 1, 0);
}
/* 8. le musée des Confluences */
function musee(x, X, w) {
  const h = mob ? 50 : 66,
    Y = QY - h;
  const cloud = (u) => [
      0.24 + 0.09 * abs(u - 0.42) * (u < 0.42 ? 2.2 : 0.6),
      u < 0.12 ? 0.86 : 0.98 - 0.16 * max(0, u - 0.45),
    ],
    bot = 0.66;
  for (let j = 0; j < h * bot; j++) {
    const u = j / h / bot,
      [l, r] = cloud(u);
    x.r(X + l * w - 1, Y + j, (r - l) * w + 2, 1, 0);
  }
  for (let j = 1; j < h * bot - 1; j++) {
    const u = j / h / bot,
      [l, r] = cloud(u);
    for (let i = ceil(X + l * w); i < X + r * w - 1; i++) {
      const v = (i - X) / w,
        k = sin(v * 11 + u * 2.4) + u * 1.5 - v * 0.7;
      x.r(i, Y + j, 1, 1, k + bay(i, j) * 0.55 < -0.1 ? 3 : k + bay(i, j) * 0.55 < 0.95 ? 2 : 1);
    }
  }
  for (const [a, b, c, d] of [
    [0.3, 0.1, 0.94, 0.26],
    [0.36, 0.3, 0.98, 0.4],
  ])
    for (let i = 0; i < (c - a) * w; i++)
      x.r(X + a * w + i, Y + (((b + ((d - b) * i) / ((c - a) * w)) * h * bot) / 0.66) * 0.66, 1, 1, 0);
  // le cristal, vitré, à la proue
  const G = [
      [0, 1],
      [0.05, 0.52],
      [0.17, 0.2],
      [0.33, 0.02],
      [0.42, 0.34],
      [0.38, 1],
    ],
    lx = (u) => {
      let l = 1,
        r = 0;
      for (let k = 0; k < G.length; k++) {
        const A = G[k],
          B = G[(k + 1) % G.length];
        if ((A[1] - u) * (B[1] - u) <= 0 && A[1] != B[1]) {
          const z = A[0] + ((B[0] - A[0]) * (u - A[1])) / (B[1] - A[1]);
          l = min(l, z);
          r = max(r, z);
        }
      }
      return [l, r];
    };
  for (let j = 0; j < h; j++) {
    const [l, r] = lx(j / h);
    if (r <= l) continue;
    x.r(X + l * w - 1, Y + j, (r - l) * w + 2, 1, 0);
    for (let i = ceil(X + l * w); i < X + r * w - 1; i++) {
      const d = (i - X + j) % 9 == 0 || (i - X - j + 400) % 11 == 0;
      x.r(i, Y + j, 1, 1, d ? 1 : (i - X) / w < 0.2 ? 3 : 2);
    }
  }
  // pilotis et marches
  for (const a of [0.48, 0.62, 0.78, 0.9]) {
    x.r(X + a * w, Y + h * bot, 5, h * (1 - bot), 0);
    x.r(X + a * w + 1, Y + h * bot, 2, h * (1 - bot), 1);
  }
  for (let k = 0; k < 5; k++) x.r(X + w * 0.4, QY - 2 - k * 2, w * (0.3 - k * 0.045), 1, k % 2 ? 0 : 3);
  x.r(X + w * 0.4, QY - 1, w * 0.58, 1, 0);
}
function pontArc(x, a, b) {
  x.r(a, QY - 10, b - a, 3, 0);
  x.r(a, QY - 9, b - a, 1, 3);
  const n = mob ? 1 : 2,
    w = (b - a) / n;
  for (let k = 0; k < n; k++)
    for (let i = 0; i < w; i++) {
      const q = (i / w) * 2 - 1,
        y = QY - 10 - 22 * (1 - q * q);
      x.r(a + k * w + i, y, 1, 2, 0);
      if (floor(i) % 7 == 0) x.r(a + k * w + i, y, 1, QY - 10 - y, 0);
    }
  for (let k = 0; k <= n; k++) x.r(a + k * w - 3, QY - 8, 6, RY - QY + 8, 0);
}

/* façades avec écran : (X, largeur, haut du mur, o : sans écran, pour le mobile) */
const mur = (x, X, w, Y, n, a = 3, b = 2) => {
  x.r(X - 1, Y - 1, w + 2, QY - Y + 1, 0);
  x.r(X, Y, w, QY - Y, n ? 1 : a);
  x.d(X + w * 0.7, Y, round(w * 0.3), QY - Y, n ? 0 : b, 0.4);
};
const arcades = (x, X, w, n, k = 13, h = 12) => {
  const c = floor((w - 6) / k);
  for (let i = 0; i < c; i++) {
    const a = X + 4 + (i * (w - 8)) / c;
    arch(x, a, QY - h, 8, h, 0);
    if (n && i % 3) x.r(a + 2, QY - h + 2, 4, h - 2, 2);
  }
};
const rang = (x, X, w, Y, n, s = 1) => {
  const c = floor((w - 6) / 10);
  for (let i = 0; i < c; i++) {
    const a = round(X + 4 + (i * (w - 8)) / c);
    x.r(a, Y, 5, 8, 0);
    if (n && rnd(i * 3 + s) > 0.4) x.r(a, Y, 5, 8, 3);
    else x.r(a + 1, Y + 1, 1, 3, n ? 1 : 2);
  }
};
export const F = {
  vieux(x, X, w, Y) {
    const tw = 26;
    for (const a of [X - tw + 2, X + w - 2]) {
      const h = QY - Y + 20;
      x.r(a, QY - h, tw, h, 0);
      x.r(a + 1, QY - h + 1, tw - 2, h, 3);
      x.d(a + 17, QY - h + 1, 8, h, 2, 0.6);
      for (let y = QY - h + 24; y < QY - 24; y += 26) x.r(a - 1, y, tw + 2, 2, 0);
      for (let k = 0; k < 7; k++) x.r(a + k * 4, QY - h - 4, 2, 4, 0);
      for (let y = QY - h + 5; y < QY - 36; y += 26) for (const q of [8, 18]) ogive(x, a + q, y, 6, 15, 0);
      ogive(x, a + 13, QY - 24, 15, 24, 0);
      ogive(x, a + 13, QY - 19, 8, 19, 1);
    }
    mur(x, X, w, Y, 0);
    const C = X + w / 2,
      h = Y - 19;
    for (let k = 0; k < h; k++) {
      const a = (1 - k / h) * w * 0.5;
      x.r(C - a - 1, Y - k, a * 2 + 2, 1, 0);
      if (k < h - 3) x.r(C - a + 1, Y - k, max(1, a * 2 - 2), 1, 3);
    }
    ell(x, C, Y - 9, 9, 9, 0);
    ell(x, C, Y - 9, 7, 7, 2);
    for (let k = 0; k < 8; k++)
      for (let q = 2; q < 7; q++) x.r(C + cos((k * PI) / 4) * q, Y - 9 + sin((k * PI) / 4) * q, 1, 1, 0);
    for (const q of [0.2, 0.5, 0.8]) {
      ogive(x, X + w * q, QY - 15, 18, 15, 0);
      ogive(x, X + w * q, QY - 10, 9, 10, 1);
    }
  },
  croix(x, X, w, Y) {
    mur(x, X, w, Y, 0, 2, 1);
    x.r(X - 3, Y - 4, w + 6, 4, 0);
    for (let k = 0; k < 7; k++) x.r(X + k, Y - 5 - k, w - k * 2, 1, k % 2 ? 1 : 0);
    for (const q of [0.1, 0.32, 0.7, 0.9]) {
      x.r(X + w * q, Y - 19, 6, 9, 0);
      x.r(X + w * q + 1, Y - 18, 4, 7, 1);
      x.r(X + w * q, Y - 21, 2, 2, 0);
      x.r(X + w * q + 4, Y - 21, 2, 2, 0);
    }
    arcades(x, X, w, 0);
  },
  terreaux(x, X, w, Y) {
    for (const a of [X - 13, X + w - 13]) {
      x.r(a - 1, Y - 3, 28, QY - Y + 3, 0);
      x.r(a, Y - 2, 26, QY - Y + 2, 1);
      for (let k = 0; k < 12; k++) x.r(a - 1 + k * 0.9, Y - 4 - k, 28 - k * 1.8, 1, k % 4 ? 1 : 0);
      x.r(a + 12, Y - 21, 2, 6, 3);
      for (let y = Y + 6; y < QY - 24; y += 20)
        for (const q of [5, 16]) {
          arch(x, a + q, y, 6, 11, 0);
          x.r(a + q + 1, y + 1, 4, 10, 3);
          x.r(a + q + 3, y + 1, 1, 10, 1);
          x.r(a + q - 1, y + 11, 8, 1, 0);
          for (let i = 0; i < 7; i += 3) x.r(a + q - 1 + i, y + 10, 1, 1, 3);
        }
    }
    mur(x, X, w, Y, 1);
    x.r(X - 2, Y - 2, w + 4, 2, 3);
    const C = X + w / 2;
    x.r(C - 13, Y - 21, 26, 21, 0);
    x.r(C - 12, Y - 20, 24, 20, 1);
    x.r(C - 14, Y - 22, 28, 2, 3);
    ell(x, C, Y - 11, 8, 8, 0);
    ell(x, C, Y - 11, 7, 7, 3);
    x.r(C, Y - 16, 1, 6, 0);
    x.r(C, Y - 11, 4, 1, 0);
    for (let k = 0; k < 9; k++) {
      const a = 12 * sqrt(1 - (k / 9) ** 2);
      x.r(C - a, Y - 23 - k, a * 2, 1, k % 3 ? 1 : 2);
    }
    arcades(x, X, w, 1, 14);
  },
  partdieu(x, X, w, Y) {
    mur(x, X, w, Y, 0);
    x.r(X - 6, Y - 5, w + 12, 5, 0);
    x.r(X - 5, Y - 4, w + 10, 2, 2);
    for (let i = 2; i < w - 4; i += 8) {
      x.r(X + i, QY - 19, 4, 19, 1);
      x.r(X + i, QY - 19, 4, 2, 0);
    }
    const C = X + w / 2;
    ell(x, C, Y - 14, 10, 10, 0);
    ell(x, C, Y - 14, 8, 8, 3);
    x.r(C, Y - 20, 1, 7, 0);
    x.r(C, Y - 14, 5, 1, 0);
  },
  hoteldieu(x, X, w, Y, o) {
    mur(x, X, w, Y, 0);
    x.r(X - 2, Y - 3, w + 4, 3, 0);
    x.r(X - 1, Y - 2, w + 2, 1, 2);
    const C = X + w / 2,
      a = o ? 15 : 30,
      b = o ? 13 : 21;
    x.r(C - a - 3, Y - 7, a * 2 + 6, 5, 0);
    x.r(C - a - 2, Y - 6, a * 2 + 4, 3, 3);
    for (let k = 0; k < b; k++) {
      const q = a * sqrt(1 - (k / b) ** 2) ** 0.8;
      x.r(C - q - 1, Y - 8 - k, q * 2 + 2, 1, 0);
      if (k < b - 1) {
        x.r(C - q, Y - 8 - k, q * 2, 1, 2);
        x.r(C + q * 0.35, Y - 8 - k, q * 0.6, 1, 1);
        x.r(C - q * 0.6, Y - 8 - k, max(1, q * 0.3), 1, 3);
      }
    }
    x.r(C - 3, Y - b - 14, 6, 7, 0);
    x.r(C - 2, Y - b - 13, 4, 5, 3);
    x.r(C, Y - b - 19, 1, 6, 0);
    for (const s of [-1, 1]) {
      const p = C + s * w * 0.38;
      for (let k = 0; k < 7; k++) x.r(p - 14 + k * 2, Y - 4 - k, 28 - k * 4, 1, k % 6 ? 3 : 0);
    }
    if (o) rang(x, X, w, Y + 4, 0);
    arcades(x, X, w, 0, o ? 11 : 13, o ? 10 : 13);
  },
  opera(x, X, w, Y, o) {
    const C = X + w / 2,
      b = o ? 17 : 23,
      a = w / 2 - 3,
      V = Y - (o ? 6 : 9);
    for (let j = 0; j < b; j++) {
      const q = a * sqrt(1 - (j / b) ** 2);
      x.r(C - q - 1, V - j, q * 2 + 2, 1, 0);
      if (j < b - 1) {
        x.r(C - q, V - j, q * 2, 1, j % 4 == 3 ? 0 : 1);
        for (let i = -9; i <= 9; i++) x.r(C + (i / 9) * q, V - j, 1, 1, j % 4 == 3 ? 2 : i % 3 ? 2 : 3);
      }
    }
    mur(x, X, w, Y, 1);
    x.r(X - 2, Y - 2, w + 4, 3, 0);
    x.r(X - 1, Y - 1, w + 2, 1, 3);
    const c = o ? 6 : 8;
    for (let i = 0; i < c; i++) {
      const p = round(X + (w * (i + 0.5)) / c);
      x.r(p - 1, V + 1 - (o ? 5 : 7), 3, o ? 5 : 7, 3);
      x.r(p - (i % 2 ? 2 : 0), V - (o ? 3 : 5), 3, 1, 3);
      x.r(p - 2, V + (o ? 2 : 4), 5, 3, 0);
      x.r(p - 1, V + (o ? 3 : 5), 3, 2, 3);
    }
    if (o) rang(x, X, w, Y + 4, 1, 4);
    arcades(x, X, w, 1, o ? 12 : 20, o ? 11 : 16);
  },
  halle(x, X, w, Y, o) {
    const C = X + w / 2,
      n = o ? 4 : 5,
      h = o ? 5 : 6;
    for (let k = 0; k < n; k++) {
      const a = (w / 2 + 5) * (1 - k * 0.19),
        y = Y - h * (k + 1);
      x.r(C - a - 2, y - 1, a * 2 + 4, h + 2, 0);
      x.r(C - a - 1, y, a * 2 + 2, 2, 2);
      x.r(C - a + 3, y + 2, a * 2 - 6, h - 2, 3);
      for (let i = -a + 4; i < a - 3; i += 4) x.r(C + i, y + 2, 1, h - 2, 1);
    }
    mur(x, X, w, Y, 0, 2, 1);
    x.r(X - 3, Y - 2, w + 6, 3, 0);
    if (o) rang(x, X, w, Y + 3, 0);
    const c = o ? 5 : 7;
    for (let i = 0; i < c; i++) {
      const p = X + 4 + (i * (w - 8)) / c;
      x.r(p, QY - 14, (w - 8) / c - 4, 14, 0);
      x.r(p + 1, QY - 13, (w - 8) / c - 6, 5, 1);
    }
  },
  gratteciel(x, X, w, Y, o) {
    const T = (a, ww, h) => {
      for (let k = 0; k < 3; k++) {
        const q = ww - k * 7,
          y = QY - h - k * (o ? 7 : 9);
        x.r(a + k * 3.5 - 1, y - 1, q + 2, QY - y + 1, 0);
        x.r(a + k * 3.5, y, q, QY - y, k % 2 ? 2 : 1);
      }
      for (let y = QY - h - 10; y < QY - 10; y += 6)
        for (let i = 3; i < ww - 4; i += 5) x.r(a + i, y, 3, 3, rnd(i * 7 + y) > 0.45 ? 3 : 0);
      x.r(a + ww / 2, QY - h - (o ? 24 : 30), 1, 10, 3);
    };
    if (o) {
      T(X - 6, 24, 24);
      T(X + w - 18, 24, 24);
      mur(x, X + 22, w - 44, QY - 20, 1);
      x.r(X + w / 2 - 5, QY - 38, 10, 38, 0);
      x.r(X + w / 2 - 4, QY - 37, 8, 37, 2);
      ell(x, X + w / 2, QY - 31, 3, 3, 3);
      arcades(x, X + 22, w - 44, 1, 11, 9);
      return;
    }
    T(X - 26, 30, QY - Y - 16);
    T(X + w - 4, 30, QY - Y - 26);
    mur(x, X, w, Y, 1);
    for (let k = 0; k < 3; k++) {
      const a = w * (0.5 - 0.13 * (k + 1));
      x.r(X + w / 2 - a - 1, Y - 8 * (k + 1) - 1, a * 2 + 2, 10, 0);
      x.r(X + w / 2 - a, Y - 8 * (k + 1), a * 2, 8, k % 2 ? 1 : 2);
      for (let i = -a + 4; i < a - 4; i += 7)
        x.r(X + w / 2 + i, Y - 8 * (k + 1) + 2, 3, 4, rnd(i * 3 + k) > 0.4 ? 3 : 0);
    }
    arcades(x, X, w, 1, 15);
  },
};
const cadre = (x, t) => {
  x.r(t.x - 2, t.y - 2, t.w + 4, t.h + 4, 3);
  x.r(t.x - 1, t.y - 1, t.w + 2, t.h + 2, 0);
};
function tree(x, X, s) {
  const n = night(X / W - 0.5);
  x.r(X - 1, QY - 20, 3, 20, 0);
  x.r(X - 4, QY - 18, 3, 2, 0);
  x.r(X + 2, QY - 21, 4, 2, 0);
  for (const [dx, dy, r] of [
    [0, -32, 10],
    [-8, -25, 7],
    [8, -26, 8],
    [2, -22, 7],
  ])
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++)
        if (i * i + j * j <= r * r + rnd(i * 3 + j * 7 + s) * 8) {
          const l = (-i * 0.5 - j) / r + (rnd(floor((i + 20) / 3) * 7 + floor((j + 20) / 2) * 3 + s) - 0.5) * 1.1;
          x.r(X + dx + i, QY + dy + j, 1, 1, l > 0.45 ? (n ? 1 : 2) : l < -0.55 ? 0 : n ? 0 : 1);
        }
}

export function street() {
  const w = W * N,
    x = mk(w, H),
    D = !mob;
  wins = [];
  wheel = fount = statue = null;
  const mh = mob ? floor(H * (H < 235 ? 0.29 : 0.31)) : QY - 51 - round(56 / P),
    pw = min(mob ? W - 14 : min(180, round(W * 0.47)), round(mh / 0.625)),
    ph = round(pw * 0.625),
    top = mob ? round(56 / P) + 7 : QY - ph - 24;
  ST = stages.map((s) => ({
    x: s.sc * W + (mob ? round((W - pw) / 2) : s.s.cote ? round(W * 0.075) : W - pw - round(W * 0.075)),
    y: top,
    w: pw,
    h: ph,
  }));
  const at = (k) => {
    const i = ix(k);
    return i < 0 ? null : { a: i * W, t: SC[i].p && ST[stages.findIndex((s) => s.sc == i)], g: SC[i].cote };
  };
  // place le bâtiment autour de l'écran (ordinateur) ou en petit sous le panneau (mobile)
  const pose = (k, q, sol, n, fond) => {
    const { a, t } = q;
    ground(x, a, a + W, sol, n);
    if (D) {
      fond && fond();
      F[k](x, t.x - 9, t.w + 18, t.y - 9);
      cadre(x, t);
    }
  };
  // l'espace libre entre le panneau et l'écran, puis le bord extérieur
  const trou = (q) =>
    q.g
      ? q.t.x + q.t.w + 9 + (q.a + W * 0.94 - min(W * 0.34, 430 / P) - q.t.x - q.t.w - 9) / 2
      : (q.t.x - 9 + q.a + W * 0.06 + min(W * 0.34, 430 / P)) / 2;
  const berge = (a, h = RY) => {
    for (let i = 0; i < W; i++) {
      x.r(a + i, QY, 1, 3, 3);
      x.r(a + i, QY, 1, 1, 0);
      x.r(a + i, QY + 3, 1, h - QY - 3, 2);
      if ((i + 7) % 14 == 0) x.r(a + i, QY + 3, 1, 5, 1);
      if (i % 14 == 0) x.r(a + i, QY + 8, 1, h - QY - 8, 1);
      x.r(a + i, QY + 3, 1, 1, 0);
      x.r(a + i, QY + 8, 1, 1, 1);
    }
  };
  let q;
  // les quais de Saône
  if (ix("quais") >= 0) {
    fill(x, -6, W, mob ? (H < 235 ? 24 : 34) : 40, mob ? (H < 235 ? 31 : 44) : 52, 0, 1);
    berge(0);
    for (const p of mob ? [0.62, 0.9] : [0.05, 0.2, 0.5, 0.64, 0.83]) tree(x, round(p * W), 1 + floor(p * 10));
    lamp(x, round(W * (mob ? 0.12 : 0.42)), 0);
    if (D) lamp(x, round(W * 0.73), 0);
  }
  // le Vieux Lyon
  if ((q = at("vieux"))) {
    const { a, t } = q,
      C = a + round(W * (mob ? 0.5 : 0.58));
    if (t && D) {
      pose("vieux", q, "pave", 0, () => {
        fill(x, a, a + W, 52, 66, 0, 31);
      });
    } else {
      ground(x, a, a + W, "pave", 0);
      if (D) {
        fill(x, a, a + round(W * 0.1), 66, 80, 0, 31);
        bouchon(x, a + round(W * 0.1), 58);
        fill(x, C + 50, a + W - 64, 60, 78, 0, 12);
        tourRose(x, a + W - 64);
        fill(x, a + W - 40, a + W, 56, 74, 0, 18);
      } else {
        fill(x, a, C - 49, 58, 70, 0, 31);
        fill(x, C + 49, a + W, 58, 70, 0, 12);
      }
      saintJean(x, C);
      if (D) {
        lamp(x, a + round(W * 0.38), 0);
        lamp(x, C + 66, 0);
      }
    }
  }
  // le Grand Hôtel-Dieu, quai du Rhône
  if ((q = at("hoteldieu"))) {
    const { a } = q;
    if (D) {
      fill(x, a, a + W, 44, 56, 0, 51);
      pose("hoteldieu", q, "dalle", 0, () => fill(x, a, a + W, 44, 56, 0, 51));
      tree(x, trou(q), 3);
    } else {
      fill(x, a, a + W, 20, 24, 0, 51);
      F.hoteldieu(x, a + 8, W - 16, QY - 26, 1);
    }
    berge(a);
  }
  // Bellecour
  if ((q = at("bellecour"))) {
    const { a, t } = q;
    ground(x, a, a + W, "gravier", 0);
    if (t && D) {
      fill(x, a, a + W, 34, 42, 0, 44);
      wheel = { x: t.x + round(t.w / 2), y: t.y + 38, r: min(74, t.y + 18), fond: 0 };
      x.clearRect(wheel.x - 70, 0, 140, t.y - 6);
      wheel.fond = true;
      mur(x, t.x - 9, t.w + 18, t.y - 7, 0, 2, 1);
      x.r(t.x - 11, t.y - 9, t.w + 22, 3, 0);
      arcades(x, t.x - 9, t.w + 18, 0);
      cadre(x, t);
      louis(x, round(trou(q)));
    } else {
      fill(x, a, a + W, mob ? 30 : 38, mob ? 38 : 46, 0, 44);
      const r = mob ? 38 : 58;
      wheel = { x: a + round(W * (mob ? 0.66 : 0.7)), y: QY - r - 10, r, fond: false };
      for (const s of [-1, 1]) for (let k = 0; k < r + 10; k++) x.r(wheel.x + s * k * 0.42, wheel.y + k, 2, 1, 0);
      x.r(wheel.x - 24, QY - 5, 48, 5, 0);
      x.r(wheel.x - 23, QY - 4, 46, 2, 3);
      if (D) for (const p of [0.05, 0.15, 0.25, 0.93]) tree(x, round(a + W * p), 5 + p * 10);
      else tree(x, a + 8, 3);
      louis(x, a + round(W * (mob ? 0.26 : 0.44)));
      if (D) lamp(x, a + round(W * 0.55), 0);
    }
  }
  // le parc de la Tête d'Or
  if ((q = at("parc"))) {
    const { a, t } = q;
    for (let i = 0; i < (mob ? 7 : 16); i++)
      gros(x, a + (W * (i + 0.3)) / (mob ? 7 : 16), (mob ? 15 : 27) + rnd(i) * (mob ? 7 : 18), i % 3 ? 1 : 2);
    x.r(a, QY - 3, W, RY - QY + 3, 1);
    for (let i = 0; i < W; i++) {
      const k = rnd(i) * 4;
      x.r(a + i, QY - 3 - k, 1, k + 1, i % 3 ? 1 : 2);
      if (i % 5 == 0) x.r(a + i, QY + 2 + k, 2, 1, 2);
      if (rnd(i * 3) > 0.93) x.r(a + i, QY + 1 + k, 1, 1, 3);
    }
    x.r(a, RY - 1, W, 1, 0);
    if (D && t) {
      const X = t.x - 9,
        ww = t.w + 18;
      if (q.g) girafe(x, X + ww + 42, -1, 34);
      else girafe(x, X - 44, 1, 34);
      serre(x, X, t.y - 8, ww, QY - t.y + 8, [48, min(26, t.y - 26)]);
      panes(x, X + 2, t.y + t.h + 4, ww - 4, QY - t.y - t.h - 6);
      x.r(X, QY - 4, ww, 2, 0);
      cadre(x, t);
      gros(x, q.g ? X + ww + 4 : X - 4, 9, 2);
      gros(x, q.g ? X - 9 : X + ww + 9, 13, 2);
    } else {
      const ww = D ? 150 : 78,
        X = !D ? a + W - ww - 5 : N > 1 ? a + W * 0.5 : a + W - ww - 8,
        y = QY - (D ? 44 : 24);
      serre(x, X, y, ww, QY - y, D ? [42, 32] : [20, 17]);
      panes(x, X + 2, y + 3, ww - 4, QY - y - 4);
      if (D && (N > 1 || W > 350)) girafe(x, N > 1 ? a + W * 0.25 : X - 34, 1, 34);
    }
  }
  // l'île Barbe
  if ((q = at("barbe"))) {
    const { a, t } = q,
      cl = (X, h) => {
        x.r(X - 9, QY - h, 18, h, 0);
        x.r(X - 8, QY - h + 1, 16, h, 3);
        x.d(X + 2, QY - h + 1, 6, h, 2, 0.6);
        for (const y of [h - 5, h - 20]) for (const k of [-4, 3]) arch(x, X + k - 1, QY - y, 4, 8, 0);
        x.r(X - 10, QY - h + 15, 20, 1, 0);
        for (let k = 0; k < (D ? 20 : 12); k++) {
          const s = (1 - k / (D ? 20 : 12)) * 10;
          x.r(X - s - 1, QY - h - k, s * 2 + 2, 1, 0);
          x.r(X - s, QY - h - k, s * 1.2, 1, 1);
        }
        x.r(X, QY - h - (D ? 26 : 17), 1, 6, 0);
      };
    for (let i = 0; i < (mob ? 8 : 18); i++)
      gros(x, a + (W * (i + 0.4)) / (mob ? 8 : 18), (mob ? 12 : 24) + rnd(i + 5) * (mob ? 6 : 18), i % 3 == 1 ? 2 : 1);
    x.r(a, QY - 3, W, RY - QY + 3, 1);
    for (let i = 0; i < W; i++) {
      const k = rnd(i) * 4;
      x.r(a + i, QY - 3 - k, 1, k + 1, i % 3 ? 1 : 2);
      if (i % 6 == 0) x.r(a + i, RY - 3 - k, 4, 3, 2);
    }
    x.r(a, RY - 1, W, 1, 0);
    if (D) {
      cl(round(trou(q)), 88);
      const X = t.x - 9,
        ww = t.w + 18;
      for (const p of [X - 3, X + ww - 2]) {
        x.r(p, t.y - 18, 5, QY - t.y + 18, 0);
        x.r(p + 1, t.y - 17, 2, QY - t.y + 17, 2);
      }
      x.r(X - 8, t.y - 14, ww + 16, 4, 0);
      x.r(X - 7, t.y - 13, ww + 14, 1, 2);
      for (let i = 0; i <= ww; i++) {
        const y = t.y - 10 + sin((i / ww) * PI * 3) ** 2 * 6;
        x.r(X + i, y, 1, 1, 0);
        if (i % 12 == 6) x.r(X + i - 1, y + 1, 3, 3, 3);
      }
      x.r(X, t.y - 4, ww, t.h + 8, 0);
      cadre(x, t);
      x.r(X + 20, t.y + t.h + 4, 3, 30, 0);
      x.r(X + ww - 23, t.y + t.h + 4, 3, 30, 0);
      gros(x, X + 18, 8, 2);
      gros(x, X + ww - 14, 11, 2);
      gros(x, X + ww * 0.5, 7, 1);
    } else {
      cl(a + 34, 36);
      for (const p of [a + 66, a + 112]) {
        x.r(p, QY - 32, 4, 32, 0);
        x.r(p + 1, QY - 31, 1, 31, 3);
      }
      for (let i = 0; i <= 46; i++) {
        const u = i / 23 - 1;
        x.r(a + 67 + i, QY - 8 - 22 * u * u, 1, 1, 0);
        if (i % 6 == 0) x.r(a + 67 + i, QY - 8 - 22 * u * u, 1, 8 + 22 * u * u, 0);
      }
      x.r(a + 56, QY - 7, W - 56, 3, 0);
      x.r(a + 56, QY - 6, W - 56, 1, 3);
    }
  }
  // la Croix-Rousse
  if ((q = at("croix"))) {
    const { a, t } = q,
      C = a + round(W * 0.5),
      mw = mob ? 44 : 70,
      h = mob ? 56 : 74;
    ground(x, a, a + W, "pave", 0);
    if (t && D) {
      const X = t.x - 9,
        ww = t.w + 18;
      let s = 2;
      for (let p = X; p > a; s++) {
        const b = min(44 + rnd(s) * 10, p - a);
        p -= b;
        canut(x, round(p), round(b), 84 + floor(rnd(s * 3) * 24), s);
      }
      for (let p = X + ww; p < a + W; s++) {
        const b = min(44 + rnd(s) * 10, a + W - p);
        canut(x, round(p), round(b), 80 + floor(rnd(s * 3) * 26), s);
        p += b;
      }
      F.croix(x, X, ww, t.y - 9);
      cadre(x, t);
      lamp(x, round(trou(q)), 0);
    } else {
      montee(x, C, mw, h);
      let s = 1;
      for (let X = C - mw / 2; X > a; s++) {
        const ww = min(mob ? 46 : 44 + rnd(s) * 12, X - a);
        X -= ww;
        canut(x, round(X), round(ww), mob ? 88 : 92 + floor(rnd(s * 3) * 20), s);
      }
      for (let X = C + mw / 2; X < a + W; s++) {
        const ww = min(mob ? 46 : 44 + rnd(s) * 12, a + W - X);
        canut(x, round(X), round(ww), mob ? 82 : 88 + floor(rnd(s * 3) * 22), s);
        X += ww;
      }
      lamp(x, C - mw / 2 - 5, 0);
      lamp(x, C + mw / 2 + 5, 0);
      if (D) {
        tree(x, a + 30, 2);
        tree(x, a + W - 36, 4);
      }
    }
  }
  // l'Opéra
  if ((q = at("opera"))) {
    const { a } = q;
    if (D) {
      pose("opera", q, "dalle", 1, () => fill(x, a, a + W, 50, 64, 1, 61));
      lamp(x, round(trou(q)), 1);
    } else {
      ground(x, a, a + W, "dalle", 1);
      fill(x, a, a + W, 16, 20, 1, 61);
      F.opera(x, a + 18, W - 36, QY - 27, 1);
    }
  }
  // les Terreaux
  if ((q = at("terreaux"))) {
    const { a, t } = q,
      C = a + round(W * 0.5);
    if (t && D) {
      pose("terreaux", q, "dalle", 1, () => fill(x, a, a + W, 46, 58, 1, 70));
      bartholdi(x, round(t.x + t.w * 0.5));
    } else {
      ground(x, a, a + W, "dalle", 1);
      if (D) fill(x, a, a + W, 46, 58, 1, 70);
      hotelDeVille(x, D ? C + 30 : C, mob ? 120 : 176);
      bartholdi(x, D ? a + round(W * 0.24) : C);
      if (D) {
        lamp(x, a + 20, 1);
        lamp(x, a + W - 22, 1);
      }
    }
  }
  // le théâtre antique
  if ((q = at("theatre"))) {
    const { a, t } = q,
      C = a + W / 2;
    ground(x, a, a + W, "dalle", 1);
    theatre(x, a, C, W * (mob ? 0.62 : 0.6), mob ? 58 : 96);
    if (D && t) {
      const X = t.x - 14,
        ww = t.w + 28,
        o = q.g ? 1 : -1,
        E = q.g ? X + ww : X;
      x.r(X, t.y - 9, ww, QY - t.y + 9, 0);
      x.r(X + 1, t.y - 8, ww - 2, QY - t.y + 8, 1);
      for (let i = 0; i < ww; i += 2) {
        const k = 5 + floor(rnd(floor(i / 9) + 3) * 12 * abs(i / ww - 0.5) * 2);
        x.r(X + i, t.y - 9 - k, 2, k, 0);
        if (k > 2) x.r(X + i, t.y - 8 - k, 2, k - 1, i % 6 ? 1 : 2);
      }
      for (let y = t.y - 4; y < QY; y += 6) for (let i = (y % 4) * 3; i < ww - 4; i += 13) x.r(X + 2 + i, y, 9, 1, 0);
      const by = t.y + t.h + 5;
      for (let i = 0; i < ww - 16; i += 17) {
        arch(x, X + 8 + i, by + 3, 10, QY - by - 3, 0);
        if (i % 34) x.r(X + 10 + i, by + 6, 6, QY - by - 6, 2);
      }
      cadre(x, t);
      colonne(x, X - 4, QY - t.y + 4, 8);
      colonne(x, X + ww - 4, QY - t.y - 18, 8);
      colonne(x, E + o * 16, 46);
      colonne(x, q.g ? a + W - 12 : a + 6, 64);
    } else {
      colonne(x, a + 14, 40);
      colonne(x, a + 26, 30);
      colonne(x, a + W - 22, 44);
      colonne(x, a + W - 34, 18);
    }
  }
  // les Gratte-Ciel
  if ((q = at("gratteciel"))) {
    const { a } = q;
    if (D) pose("gratteciel", q, "dalle", 1, () => fill(x, a, a + W, 44, 60, 1, 81));
    else {
      ground(x, a, a + W, "dalle", 1);
      F.gratteciel(x, a + 12, W - 24, 0, 1);
    }
  }
  // la Part-Dieu
  if ((q = at("partdieu"))) {
    const { a, t } = q;
    ground(x, a, a + W, "rail", 0);
    if (t && D) {
      incity(x, round(q.g ? t.x + t.w + 30 : t.x - 52), 30, 96);
      crayon(x, round(q.g ? a + W - 22 : a + 24), 104);
      incity(x, q.g ? a - 6 : a + W - 20, 26, 86);
      F.partdieu(x, t.x - 9, t.w + 18, t.y - 9);
      cadre(x, t);
    } else if (D && N < 2) {
      // derrière un titre : les tours à droite du texte
      fill(x, a, a + 40, 40, 60, 0, 90);
      crayon(x, a + round(W * 0.54), 104);
      incity(x, a + W - 50, 34, 118);
      tree(x, a + round(W * 0.33), 4);
    } else if (D) {
      fill(x, a, a + 40, 40, 60, 0, 90);
      incity(x, a + round(W * 0.17), 34, 118);
      crayon(x, a + round(W * 0.43), 104);
      incity(x, a + W - 44, 28, 78);
      tree(x, a + round(W * 0.33), 4);
      tree(x, a + W - 60, 6);
    } else {
      incity(x, a + 8, 28, 104);
      crayon(x, a + W * 0.5, 90);
    }
  }
  // la Halle Tony Garnier
  if ((q = at("halle"))) {
    const { a } = q;
    if (D) {
      pose("halle", q, "dalle", 0, () => fill(x, a, a + W, 32, 46, 0, 101));
      tree(x, round(trou(q)), 6);
    } else {
      ground(x, a, a + W, "dalle", 0);
      F.halle(x, a + 14, W - 28, QY - 26, 1);
    }
  }
  // la Confluence
  if ((q = at("confluence"))) {
    const { a } = q;
    for (let i = 0; i < W; i++) {
      x.r(a + i, QY, 1, 3, 3);
      x.r(a + i, QY, 1, 1, 0);
      x.r(a + i, QY + 3, 1, RY - QY - 3, 2);
      x.r(a + i, QY + 3, 1, 1, 0);
      if ((i + 7) % 16 == 0) x.r(a + i, QY + 4, 1, RY - QY, 1);
    }
    if (D) {
      pontArc(x, a, a + round(W * 0.54));
      musee(x, a + round(W * 0.57), 150);
      tree(x, a + round(W * 0.555), 3);
    } else {
      musee(x, a + 8, 114);
    }
  }
  if (mob)
    ST.forEach((t) => {
      x.r(t.x - 3, t.y - 3, t.w + 6, t.h + 6, 3);
      x.r(t.x - 1, t.y - 1, t.w + 2, t.h + 2, 0);
    });
  for (let i = 1; i < N; i++) if (SC[i].eau || SC[i - 1].eau) x.r(i * W - 1, QY, 3, H - QY, 0);
  return x;
}
/* Ne garde que les fenêtres vraiment visibles : un clic ne doit pas en rallumer une cachée par un bâtiment. */
export function trierFenetres(rue) {
  const x = mk(9, 10);
  wins = wins.filter((w) => {
    x.setTransform(1, 0, 0, 1, 2 - w.x, -w.y);
    win(x, w.x, w.y, w.n, w.on, w.wall);
    const a = x.getImageData(0, 0, 9, 10).data,
      b = rue.getImageData(w.x - 2, w.y, 9, 10).data;
    return a.every((v, i) => v == b[i]);
  });
}
