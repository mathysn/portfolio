/* Le chat qui accompagne la balade : il court au sol, puis saute sur le panneau. */
import { P, QY, W, cx, kc, kx, mob, N, SC, still, glow } from "./etat";
import { spr } from "./dessin";
const { sin, floor, round, min, max, abs, PI } = Math;
const CAT = {
  run: [
    [
      "....................o..o..",
      "oo..................oooo..",
      ".oo................oooooo.",
      "..oo...............oeooeo.",
      "..ooossoossoossooooooooooo",
      "...oossoossoossoooooooooo.",
      "...ooooooooooooooooo......",
      "...oooooooooooooooo.......",
      "..ooooo.......ooooo.......",
      ".ooo.oo........oo.oo......",
      "oo....oo........oo.oo.....",
    ],
    [
      "....................o..o..",
      "....................oooo..",
      "ooo................oooooo.",
      "..ooo..............oeooeo.",
      "...oossoossoossooooooooooo",
      "...oossoossoossoooooooooo.",
      "...ooooooooooooooooo......",
      "...oooooooooooooooo.......",
      "....ooooo.....oooo........",
      ".....oooo....ooo..........",
      "......oo.oo.oo............",
    ],
  ],
  sit: [
    [
      ".........o....o.",
      ".........oo..oo.",
      ".........oooooo.",
      "........oooooooo",
      "........oeeooeeo",
      "........oooooooo",
      ".........ooeooo.",
      "........oooooo..",
      ".......sssoooo..",
      "......oooooooo..",
      ".....ssssooooo..",
      ".....ooooooooo..",
      "oo..ssssoooooo..",
      ".oo.oooooooooo..",
      ".oooooooooo.oo..",
      "..ooooooooo.ooo.",
    ],
    [
      ".........o....o.",
      ".........oo..oo.",
      ".........oooooo.",
      "........oooooooo",
      "........oooooooo",
      "........oooooooo",
      ".........ooeooo.",
      "........oooooo..",
      ".......sssoooo..",
      "......oooooooo..",
      ".....ssssooooo..",
      "oo...ooooooooo..",
      ".oo.ssssoooooo..",
      "..ooooooooooooo.",
      "...oooooooo.oo..",
      "....ooooooo.ooo.",
    ],
  ],
};
/* Le chat sombre (C) et le chat clair pour la nuit (CL) : deux poses de course, deux assises (yeux ouverts, fermés). */
const CM = { o: 0, e: 3, s: 1 },
  CN = { o: 3, e: 0, s: 2 };
export const C = { run: CAT.run.map((r) => spr(r, CM)), sit: CAT.sit.map((r) => spr(r, CM)) },
  CL = { run: CAT.run.map((r) => spr(r, CN, 0)), sit: CAT.sit.map((r) => spr(r, CN, 0)) };

export const cat = { x: 0, dir: 1, run: 0 };
export function leChat(t, f, pr, boites) {
  const ng = glow(pr);
  // le chat : dessiné par-dessus la page, il court au sol puis saute sur le panneau
  {
    const i = round(pr),
      b = boites[i],
      k = SC[i];
    let gx = i * W + W * (mob ? 0.42 : 0.36),
      gy = QY + 1;
    if (i == 0) {
      gx = W * (mob ? 0.3 : 0.33);
    } else if (b) {
      const r = b;
      gx =
        i * W +
        (r.offsetLeft + r.offsetWidth * (mob ? (i == N - 1 ? 0.9 : 0.8) : i == N - 1 ? 0.86 : k.cote ? 0.2 : 0.8)) / P;
      gy = (r.offsetTop - (getComputedStyle(r).transform != "none" ? r.offsetHeight * 0.54 : 0) + 56) / P - 1;
    }
    const near = abs(pr - i) < 0.06;
    if (!near && !still) gx = cx + W * 0.42;
    gx = min(gx, i * W + W - 23);
    const dx = gx - cat.x,
      v = still ? dx : max(-40 * f, min(40 * f, dx * (1 - 0.84 ** f)));
    cat.x += v;
    if (!still) cat.x = max(cx + 22, min(cx + W - 22, cat.x));
    if (abs(v) > 0.4) cat.dir = v > 0 ? 1 : -1;
    const T1 = near && (still || abs(dx) < 26) ? gy : QY + 1;
    if (cat.y == null || still) cat.y = T1;
    if (cat.to != T1) {
      cat.to = T1;
      cat.from = cat.y;
      cat.q = 0;
    }
    if (cat.q < 1) {
      cat.q = min(1, cat.q + 0.075 * f);
      const q = cat.q;
      cat.y = cat.from + (T1 - cat.from) * q - sin(q * PI) * (T1 < cat.from ? 16 : 4);
    }
    if (cat.hop > 0) cat.hop -= 0.07 * f;
    const run = !still && (abs(v) > 0.4 * f || cat.q < 1),
      cc = ng > 0.55 ? CL : C,
      s = run ? cc.run[floor(t * 11) & 1] : cc.sit[t % 3.6 < 0.18 ? 1 : sin(t * 2) > 0.86 ? 1 : 0],
      im = cat.dir < 0 ? s.flip : s;
    kx.clearRect(0, 0, 34, 26);
    kx.drawImage(im, round(17 - s.width / 2), 26 - s.height);
    kc.style.transform = `translate(${round((cat.x - cx - 17) * P)}px,${round((cat.y - (cat.hop > 0 ? sin(cat.hop * PI) * 12 : 0) - 26) * P)}px)`;
  }
}
