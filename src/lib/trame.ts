/** Les quatre verts du site, du plus sombre au plus clair (mêmes valeurs que les tokens de globals.css). */
const verts = [
  [16, 39, 29],
  [55, 117, 74],
  [147, 191, 91],
  [220, 237, 164],
] as const;

const bayer4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Seuil de tramage ordonné (Bayer 4 x 4), entre 0 et 1. */
export const seuil = (x: number, y: number) => (bayer4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

type Source = HTMLImageElement | HTMLCanvasElement;

/** Recadre une image en w x h (par le haut, comme `object-cover object-top`) et la réduit aux quatre verts, tramée. */
export function tramer(image: Source, w: number, h: number): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const largeur = image instanceof HTMLImageElement ? image.naturalWidth : image.width;
  const hauteur = image instanceof HTMLImageElement ? image.naturalHeight : image.height;
  const echelle = Math.min(largeur / w, hauteur / h);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, (largeur - w * echelle) / 2, 0, w * echelle, h * echelle, 0, 0, w, h);

  const pixels = context.getImageData(0, 0, w, h);
  const { data } = pixels;
  const clarte = new Float32Array(w * h);
  const echantillon: number[] = [];
  for (let i = 0; i < clarte.length; i++) {
    clarte[i] = (0.3 * data[i * 4] + 0.6 * data[i * 4 + 1] + 0.1 * data[i * 4 + 2]) / 255;
    if (i % 7 === 0) echantillon.push(clarte[i]);
  }

  // Étire le contraste : le ton le plus sombre et le plus clair de l'image prennent toute la palette.
  echantillon.sort((a, b) => a - b);
  const bas = echantillon[Math.floor(echantillon.length * 0.03)];
  const haut = Math.max(bas + 0.2, echantillon[Math.floor(echantillon.length * 0.9)]);
  for (let i = 0; i < clarte.length; i++) {
    const v = Math.max(0, Math.min(1, (clarte[i] - bas) / (haut - bas)));
    const ton = Math.max(0, Math.min(3, Math.floor(v * 3 + seuil(i % w, Math.floor(i / w)) * 0.9 + 0.05)));
    data.set(verts[ton], i * 4);
  }
  return pixels;
}
