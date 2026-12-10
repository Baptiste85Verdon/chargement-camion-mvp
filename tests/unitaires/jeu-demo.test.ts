// Jeu de démonstration du MVP (supabase/seed-mvp.sql) : chaque tournée doit
// montrer le cas pour lequel elle a été composée. Si l'algorithme change,
// ce test dit quel scénario de la démo ne tient plus.
import { describe, expect, it } from 'vitest'
import { diagnostiquerCalage } from '@/domaine/calage'
import { calculerPlan, lignesReportees, lirePlan } from '@/domaine/tournee'
import { creerDepots } from '@/donnees'

async function calculer(reference: string) {
  const depots = await creerDepots('demo')
  const [tournees, camions, articles, attente] = await Promise.all([
    depots.tournees.lister(),
    depots.camions.lister(),
    depots.articles.lister({ avecArchives: true }),
    depots.attente.lister(),
  ])
  const tournee = tournees.find((t) => t.reference === reference)
  const camion = camions.find((c) => c.id === tournee?.modeleCamionId)
  if (!tournee || !camion) throw new Error(`Tournée ou camion introuvable : ${reference}`)
  const commandes = await depots.commandes.listerParTournee(tournee.id)
  const resultat = calculerPlan(commandes, articles, camion, lignesReportees(attente))
  const lu = lirePlan(
    commandes,
    articles,
    resultat.placements.map((p, i) => ({ ...p, id: String(i), planId: 'demo' })),
  )
  return {
    commandes: commandes.length,
    malCales: diagnostiquerCalage(lu.placements, lu.unites, camion),
    ...resultat,
  }
}

describe('jeu de démonstration du MVP', () => {
  it('compte 55 commandes, dont 5 en liste d’attente', async () => {
    const depots = await creerDepots('demo')
    const tournees = await depots.tournees.lister()
    let total = 0
    for (const t of tournees) total += (await depots.commandes.listerParTournee(t.id)).length
    const attente = await depots.attente.lister()
    expect(total + attente.length).toBe(55)
    expect(attente).toHaveLength(5)
  })

  it('T-2026-201 : bien chargée, tout rentre', async () => {
    const r = await calculer('T-2026-201')
    expect(r.commandes).toBe(7)
    expect(r.enTrop).toHaveLength(0)
  })

  it('T-2026-202 : trop chargée, des articles débordent', async () => {
    const r = await calculer('T-2026-202')
    expect(r.enTrop.length).toBeGreaterThan(0)
  })

  it('T-2026-203 : peu chargée, tout rentre', async () => {
    const r = await calculer('T-2026-203')
    expect(r.commandes).toBe(3)
    expect(r.enTrop).toHaveLength(0)
  })

  it('T-2026-204 : très chargée et lourde, tout rentre', async () => {
    const r = await calculer('T-2026-204')
    expect(r.enTrop).toHaveLength(0)
  })

  it('T-2026-205 : grosse livraison de 25 commandes, tout rentre', async () => {
    const r = await calculer('T-2026-205')
    expect(r.commandes).toBe(25)
    expect(r.enTrop).toHaveLength(0)
    // Le placeur préfère les places bien calées : plus d'alerte « mal calé ».
    expect(r.malCales).toEqual([])
  })

  it('T-2026-206 : 4 commandes, 34 articles, camion bien rempli et tout rentre', async () => {
    const r = await calculer('T-2026-206')
    expect(r.commandes).toBe(4)
    expect(r.placements).toHaveLength(34)
    expect(r.enTrop).toHaveLength(0)
  })
})
