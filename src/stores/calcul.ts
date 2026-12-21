// « Lancer le calcul » et « Relancer le calcul » (cahier technique 4.4, 5.7) :
// la préparation de la tournée et la page du plan font la même chose, ici.
//
// Ce n'est pas un store Pinia : une simple fonction asynchrone, qui relit ce
// dont le calcul a besoin (commandes, catalogue, liste d'attente), appelle le
// domaine, puis enregistre une nouvelle version du plan. Relire juste avant
// de calculer évite de travailler sur des commandes périmées.
import { PLANS_DESSINES } from '@/mvp-plans'
import type { ModeleCamion, PlanChargement } from '@/domaine/modele'
import { calculerPlan, lignesReportees } from '@/domaine/tournee'
import type { Depots } from '@/donnees/depots'
import { textes } from '@/textes/fr'

export interface ResultatCalcul {
  plan: PlanChargement
  /** Message à annoncer : version, articles placés, et ceux en trop (RG-10). */
  annonce: string
}

export async function calculerEtEnregistrer(
  depots: Depots,
  tourneeId: string,
  camion: ModeleCamion,
): Promise<ResultatCalcul> {
  const [commandes, articles, attente] = await Promise.all([
    depots.commandes.listerParTournee(tourneeId),
    // Avec les archivés : une commande garde ses articles archivés (RG-21).
    depots.articles.lister({ avecArchives: true }),
    depots.attente.lister(),
  ])
  // Les lignes reportées en liste d'attente restent dans leur commande, mais
  // ne sont plus à charger (RG-11).
  const { placements, enTrop } = calculerPlan(commandes, articles, camion, lignesReportees(attente))
  const { plan } = await depots.plans.enregistrerVersion(tourneeId, placements)

  const rangs = new Map(commandes.map((c) => [c.commande.id, c.commande.rangLivraison]))
  const codes = [...new Set(enTrop.map((u) => rangs.get(u.commandeId) ?? 0))]
    .sort((a, b) => a - b)
    .map((rang) => `C${rang}`)
    .join(', ')
  const t = textes.preparation
  const annonce = [
    t.planCalcule(plan.version, placements.length),
    enTrop.length > 0 ? t.planEnTrop(enTrop.length, codes) : '',
  ]
    .filter(Boolean)
    .join(' ')
  return { plan, annonce }
}

/**
 * MVP : enregistre le plan dessiné d'une livraison de démonstration, s'il en a
 * un (`PLANS_DESSINES`). Rend l'annonce, ou `null` pour calculer comme d'habitude.
 */
export async function enregistrerPlanDessine(
  depots: Depots,
  tourneeId: string,
  reference: string,
): Promise<string | null> {
  const dessin = PLANS_DESSINES[reference]
  if (!dessin) return null
  const commandes = await depots.commandes.listerParTournee(tourneeId)
  const placements = dessin.map((d) => {
    const cmd = commandes.find((c) => c.commande.rangLivraison === d.commande)
    const ligne = cmd?.lignes[d.ligne - 1]
    if (!ligne) throw new Error(`Plan dessiné : ligne introuvable (${reference}, rang ${d.rang})`)
    return {
      ligneCommandeId: ligne.id,
      numeroUnite: d.unite,
      x: d.x,
      y: d.y,
      z: 0,
      orientation: 'aPlat' as const,
      rang: d.rang,
      statut: 'aFaire' as const,
    }
  })
  const version = await depots.plans.enregistrerVersion(tourneeId, placements)
  // Les unités absentes du dessin attendent dans la zone « Articles à placer » :
  // le testeur les place lui-même (5.7). Elles sont « retirées à la main », pas
  // en trop : aucun dépassement n'est signalé.
  const dessinees = new Set(placements.map((p) => `${p.ligneCommandeId}|${p.numeroUnite}`))
  const aPlacer = commandes
    .flatMap((c) =>
      c.lignes.flatMap((l) =>
        Array.from({ length: l.quantite }, (_, i) => ({
          ligneCommandeId: l.id,
          numeroUnite: i + 1,
        })),
      ),
    )
    .filter((u) => !dessinees.has(`${u.ligneCommandeId}|${u.numeroUnite}`))
  if (aPlacer.length > 0) {
    await depots.plans.ajuster(version.plan.id, version.placements, aPlacer)
  }
  return textes.preparation.planCalcule(version.plan.version, placements.length)
}
