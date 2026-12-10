import { describe, expect, it } from 'vitest'
import { PAGES_HORS_MVP, pageVisible } from './mvp'

describe('périmètre du MVP', () => {
  it('masque le catalogue, les camions et la saisie des commandes', () => {
    for (const nom of ['catalogue', 'fiche-camion', 'nouvelle-commande', 'commande']) {
      expect(pageVisible(nom, true)).toBe(false)
    }
  })

  it('garde le parcours principal : tournées, préparation, plan, attente', () => {
    for (const nom of ['accueil', 'preparation', 'plan', 'attente']) {
      expect(pageVisible(nom, true)).toBe(true)
      expect(PAGES_HORS_MVP.has(nom)).toBe(false)
    }
  })

  it('montre tout hors MVP', () => {
    expect(pageVisible('catalogue', false)).toBe(true)
  })
})
