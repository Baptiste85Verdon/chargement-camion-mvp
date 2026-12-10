// Mode quai (cahier fonctionnel 4.5) : où en est le chargement.
//
// Chaque placement enregistré porte un statut : « à faire » ou « chargé ».
// L'étape en cours est le premier article à faire, dans l'ordre de
// chargement ; valider l'étape le passe à « chargé ». Revenir en arrière
// repasse le dernier article chargé à « à faire ».
import type { StatutPlacement } from './modele'

export interface EtatEtape {
  rang: number
  statut: StatutPlacement
}

/** Le rang de l'étape en cours, ou `null` quand tout est chargé. */
export function etapeEnCours(etapes: readonly EtatEtape[]): number | null {
  const aFaire = etapes.filter((e) => e.statut !== 'charge').map((e) => e.rang)
  return aFaire.length ? Math.min(...aFaire) : null
}

/** Le dernier article chargé, à défaire avec « Étape précédente », ou `null`. */
export function derniereEtapeChargee(etapes: readonly EtatEtape[]): number | null {
  const chargees = etapes.filter((e) => e.statut === 'charge').map((e) => e.rang)
  return chargees.length ? Math.max(...chargees) : null
}

/** Nombre d'articles chargés et total, pour « 6 articles chargés sur 12 ». */
export function progression(etapes: readonly EtatEtape[]): { charges: number; total: number } {
  return { charges: etapes.filter((e) => e.statut === 'charge').length, total: etapes.length }
}
