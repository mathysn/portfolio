/* Les captures des projets : tramées en quatre verts, en couleur au clic. */
import { P, still, stages, enRoute } from "./etat";
import { mk, masks } from "./dessin";
import { tramer } from "@/lib/trame";
const { floor, min, max, abs } = Math;
const tramee = (im, w, h) => {
  const x = mk(w, h);
  x.putImageData(tramer(im, w, h), 0, 0);
  return x.c;
};
const tmp = mk(1, 1);
// les captures ne sont tramées qu'à l'approche du lieu
export function prepare(s) {
  if (s.prep == P * 1e4 + s.r.w) return;
  s.prep = P * 1e4 + s.r.w;
  const r = s.r;
  s.imgs ??= s.sources.map((src) => Object.assign(new Image(), { src }));
  Promise.allSettled(s.imgs.map((im) => im.decode())).then(() => {
    if (!stages.includes(s) || s.r !== r) return; // page quittée ou redimensionnée entre-temps
    s.imgs = s.imgs.filter((im) => im.width > 0);
    const w = r.w * 2,
      h = r.h * 2;
    s.dith = s.imgs.map((im) => tramee(im, w, h));
    s.full = s.imgs.map((im) => {
      const x = mk(w * 2, h * 2),
        b = w / h;
      let sw = im.width,
        sh = im.height;
      if (sw / sh > b) sw = sh * b;
      else sh = sw / b;
      x.imageSmoothingQuality = "high";
      x.drawImage(im, (im.width - sw) / 2, 0, sw, sh, 0, 0, w * 2, h * 2);
      return x.c;
    });
    s.key = "";
    if (!s.dith.length) s.el.dataset.peinte = ""; // aucune image lisible : on montre l'écran éteint
    if (still) {
      s.q = 16;
      paintStage(s, 0);
    }
  });
}
let capt = 0;
const auRepos = window.requestIdleCallback || ((g) => setTimeout(g, 200));
/* Prépare les captures une par une, pendant les temps calmes. */
export function programmerCaptures(delai) {
  clearTimeout(capt);
  capt = setTimeout(avanceCaptures, delai);
}
export const arreterCaptures = () => clearTimeout(capt);
function avanceCaptures() {
  const s = stages.find((s) => s.prep != P * 1e4 + s.r.w);
  if (!s || still) return;
  if (!enRoute) prepare(s);
  clearTimeout(capt);
  capt = setTimeout(() => auRepos(avanceCaptures), enRoute ? 400 : 60);
}
export function paintStage(s, n, f = 1) {
  prepare(s);
  const w = s.cv.width,
    h = s.cv.height,
    x = s.cv.getContext("2d");
  if (!s.dith.length) return;
  if (!s.t) s.t = n;
  if (n - s.t > 4600 && !still && s.dith.length > 1) {
    s.t = n;
    s.old = s.k;
    s.k = (s.k + 1) % s.dith.length;
    s.q = 0;
  }
  s.q = min(16, s.q + 0.6 * f);
  s.col += max(-1, min(1, s.want * 16 - s.col)) * 0.7 * f;
  if (abs(s.want * 16 - s.col) < 0.7) s.col = s.want * 16;
  const key = [s.k, floor(s.q), floor(s.col)].join();
  if (key == s.key) return;
  s.key = key;
  const layer = (src, mask, smooth) => {
    if (mask <= 0) return;
    if (mask >= 16) {
      x.imageSmoothingEnabled = smooth;
      x.drawImage(src, 0, 0, w, h);
      return;
    }
    tmp.c.width = w;
    tmp.c.height = h;
    tmp.imageSmoothingEnabled = smooth;
    tmp.drawImage(src, 0, 0, w, h);
    tmp.globalCompositeOperation = "destination-in";
    tmp.imageSmoothingEnabled = false;
    const pt = tmp.createPattern(masks[floor(mask)], "repeat");
    pt.setTransform(new DOMMatrix().scale(s.d));
    tmp.fillStyle = pt;
    tmp.fillRect(0, 0, w, h);
    tmp.globalCompositeOperation = "source-over";
    x.drawImage(tmp.c, 0, 0);
  };
  const o = s.old ?? s.k;
  layer(s.dith[o], 16);
  layer(s.dith[s.k], s.q);
  if (s.col > 0) {
    layer(s.full[s.k], s.col, true);
  }
  s.el.dataset.peinte = "";
}
