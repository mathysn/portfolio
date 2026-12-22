/* Le déplacement garde son élan : recliquer trace une nouvelle courbe qui part de la position, de la vitesse et de
   l'accélération du moment. Unités : écrans et secondes. DUREE règle le rythme de la balade. */
const { abs, min } = Math;
const DUREE = (d) => 1 + 0.85 * d;
export function courbe(x0, v0, a0, x1, T) {
  const d = x1 - x0,
    A = (20 * d - 12 * v0 * T - 3 * a0 * T * T) / (2 * T ** 3),
    B = (-30 * d + 16 * v0 * T + 3 * a0 * T * T) / (2 * T ** 4),
    C = (12 * d - 6 * v0 * T - a0 * T * T) / (2 * T ** 5);
  return {
    T,
    t: 0,
    at: (t) => [
      x0 + v0 * t + (a0 * t * t) / 2 + A * t ** 3 + B * t ** 4 + C * t ** 5,
      v0 + a0 * t + 3 * A * t * t + 4 * B * t ** 3 + 5 * C * t ** 4,
      a0 + 6 * A * t + 12 * B * t * t + 20 * C * t ** 3,
    ],
  };
}
export function trajet(pos, vit, acc, to) {
  const d = to - pos,
    T0 = DUREE(abs(d)),
    s = d < 0 ? -1 : 1;
  let best = courbe(pos, vit, acc, to, T0);
  if (vit * s < 0.05) return best;
  // déjà lancé dans ce sens : la durée la plus longue qui ne freine pas avant de repartir
  let bm = -9;
  for (let T = T0; T > T0 * 0.35; T *= 0.96) {
    const c = courbe(pos, vit, acc, to, T);
    let lo = 9,
      fin = 9;
    for (let k = 1; k <= 20; k++) {
      const v = c.at((T * k) / 20)[1] * s;
      k <= 11 ? (lo = min(lo, v)) : (fin = min(fin, v));
    }
    if (fin < -0.02) continue;
    if (lo >= vit * s * 0.85) return c;
    if (lo > bm) {
      bm = lo;
      best = c;
    }
  }
  return best;
}
