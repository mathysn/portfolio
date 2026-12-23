/**
 * Attend que la nouvelle page soit à l'écran avant de rendre le module chargé. Pendant un changement de page, le
 * navigateur fige l'image jusqu'à la fin du rendu : un long calcul lancé trop tôt se voit comme un à-coup.
 */
export async function apresAffichage<T>(chargement: Promise<T>): Promise<T> {
  const charge = await chargement;
  await new Promise<void>((suite) => requestAnimationFrame(() => requestAnimationFrame(() => suite())));
  return charge;
}
