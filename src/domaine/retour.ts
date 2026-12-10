// Retours des testeurs du MVP : un bug, un problème ou un commentaire,
// envoyés depuis n'importe quelle page (module « Signaler »).
//
// Fonctions pures : la validation de la saisie. L'envoi est dans
// src/donnees/retours.ts.

export type TypeRetour = 'bug' | 'probleme' | 'commentaire'

export interface Retour {
  type: TypeRetour
  message: string
  /** Pour être recontacté, si le testeur le souhaite. */
  email: string
  /** Page d'où le retour est envoyé, pour le reproduire. */
  page: string
}

export const LONGUEUR_MAX_MESSAGE = 2000

export type ErreursRetour = Partial<Record<'message' | 'email', 'vide' | 'tropLong' | 'format'>>

const FORMAT_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function validerRetour(r: Retour): ErreursRetour {
  const erreurs: ErreursRetour = {}
  const message = r.message.trim()
  if (!message) erreurs.message = 'vide'
  else if (message.length > LONGUEUR_MAX_MESSAGE) erreurs.message = 'tropLong'
  const email = r.email.trim()
  if (email && (!FORMAT_EMAIL.test(email) || email.length > 254)) erreurs.email = 'format'
  return erreurs
}
