// Envoi d'un retour de testeur dans la table `retours` (Supabase du
// challenge, le même projet que la landing page).
//
// Indépendant des dépôts de l'application : le MVP tourne avec ses données
// en mémoire, mais les retours doivent arriver quelque part de durable.
// Un simple appel à l'API de données, avec la clé publique : la table
// n'accepte que des ajouts (politique RLS « insert » pour le rôle anon) et
// personne ne peut la lire depuis le site.
import type { Retour } from '@/domaine/retour'

export interface ConfigRetours {
  url: string
  cle: string
}

/** La configuration lue au build ; `null` quand elle manque (développement, tests). */
export function lireConfigRetours(): ConfigRetours | null {
  const url = import.meta.env.VITE_RETOURS_URL
  const cle = import.meta.env.VITE_RETOURS_CLE
  return url && cle ? { url, cle } : null
}

export async function envoyerRetour(
  retour: Retour,
  config: ConfigRetours,
  envoi: typeof fetch = fetch,
): Promise<void> {
  const reponse = await envoi(`${config.url}/rest/v1/retours`, {
    method: 'POST',
    headers: {
      apikey: config.cle,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      source: 'mvp',
      type: retour.type,
      message: retour.message.trim(),
      email: retour.email.trim() || null,
      page: retour.page.slice(0, 300),
      navigateur: typeof navigator === 'undefined' ? null : navigator.userAgent.slice(0, 300),
      ecran: typeof window === 'undefined' ? null : `${window.innerWidth} × ${window.innerHeight}`,
    }),
  })
  if (!reponse.ok) throw new Error(`Retour refusé (${reponse.status})`)
}
