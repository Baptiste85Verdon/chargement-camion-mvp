import { describe, expect, it } from 'vitest'
import { LONGUEUR_MAX_MESSAGE, validerRetour } from './retour'

const base = { type: 'bug' as const, message: 'Le glisser ne marche pas', email: '', page: '/' }

describe('retours des testeurs du MVP', () => {
  it('demande un message', () => {
    expect(validerRetour({ ...base, message: '   ' })).toEqual({ message: 'vide' })
  })

  it('refuse un message trop long', () => {
    expect(validerRetour({ ...base, message: 'a'.repeat(LONGUEUR_MAX_MESSAGE + 1) })).toEqual({
      message: 'tropLong',
    })
  })

  it('accepte un retour sans adresse e-mail, mais vérifie celle qui est donnée', () => {
    expect(validerRetour(base)).toEqual({})
    expect(validerRetour({ ...base, email: 'nom@' })).toEqual({ email: 'format' })
    expect(validerRetour({ ...base, email: 'chef@negoce.fr' })).toEqual({})
  })
})
