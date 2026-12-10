// Périmètre du MVP du challenge Lean Startup (construction avec `--mode mvp`,
// voir `.env.mvp`).
//
// Le MVP ne montre que le parcours principal : choisir les commandes d'une
// tournée, calculer le plan, l'ajuster (glisser, clavier, recalcul) et le
// suivre sur le quai. Le catalogue, les camions et la saisie des commandes
// restent dans le code, pour que les améliorations du projet personnel se
// récupèrent par une simple fusion ; ils sont seulement masqués ici.

/** Le MVP est-il actif ? Faux pour le développement et les tests. */
export const MVP = import.meta.env.VITE_MVP === 'oui'

/** Pages masquées dans le MVP : une adresse saisie à la main ramène à l'accueil. */
export const PAGES_HORS_MVP: ReadonlySet<string> = new Set([
  'catalogue',
  'nouvel-article',
  'fiche-article',
  'camions',
  'nouveau-camion',
  'fiche-camion',
  'nouvelle-commande',
  'commande',
  'vitrine',
])

/**
 * Pages remplacées dans le MVP : la préparation d'une tournée est sautée,
 * son adresse ouvre directement le plan (calculé à la première ouverture).
 */
export const REDIRECTIONS_MVP: Readonly<Record<string, string>> = { preparation: 'plan' }

/** La page est-elle visible ? Toujours, hors MVP. */
export function pageVisible(nom: string | symbol | null | undefined, mvp = MVP): boolean {
  return !mvp || typeof nom !== 'string' || !PAGES_HORS_MVP.has(nom)
}
