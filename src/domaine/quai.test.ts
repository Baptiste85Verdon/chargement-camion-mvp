import { describe, expect, it } from 'vitest'
import { derniereEtapeChargee, etapeEnCours, progression } from './quai'

const etat = (...statuts: ('aFaire' | 'charge')[]) =>
  statuts.map((statut, i) => ({ rang: i + 1, statut }))

describe('mode quai : avancement du chargement (4.5)', () => {
  it('commence à la première étape quand rien n’est chargé', () => {
    expect(etapeEnCours(etat('aFaire', 'aFaire', 'aFaire'))).toBe(1)
    expect(derniereEtapeChargee(etat('aFaire', 'aFaire'))).toBeNull()
  })

  it('reprend au premier article à faire, dans l’ordre de chargement', () => {
    expect(etapeEnCours(etat('charge', 'charge', 'aFaire', 'aFaire'))).toBe(3)
    expect(derniereEtapeChargee(etat('charge', 'charge', 'aFaire'))).toBe(2)
  })

  it('dit que tout est chargé à la fin', () => {
    expect(etapeEnCours(etat('charge', 'charge'))).toBeNull()
  })

  it('compte les articles chargés', () => {
    expect(progression(etat('charge', 'charge', 'aFaire', 'aFaire', 'aFaire'))).toEqual({
      charges: 2,
      total: 5,
    })
  })
})
