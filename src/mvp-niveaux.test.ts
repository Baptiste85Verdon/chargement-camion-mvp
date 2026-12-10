import { describe, expect, it } from 'vitest'
import { creerDepots } from '@/donnees'
import { NIVEAUX, trouverNiveau } from './mvp-niveaux'

describe('choix du niveau du MVP', () => {
  it('propose des livraisons qui existent dans le jeu de démonstration', async () => {
    const depots = await creerDepots('demo')
    const references = new Set((await depots.tournees.lister()).map((t) => t.reference))
    for (const n of NIVEAUX) {
      expect(n.livraisons.length).toBeGreaterThan(0)
      for (const l of n.livraisons) expect(references).toContain(l.reference)
    }
  })

  it('retrouve un niveau par sa valeur, et rien pour une valeur inconnue', () => {
    expect(trouverNiveau('quotidien')?.titre).toBe('Je charge tous les jours')
    expect(trouverNiveau('expert')).toBeNull()
    expect(trouverNiveau(undefined)).toBeNull()
  })
})
