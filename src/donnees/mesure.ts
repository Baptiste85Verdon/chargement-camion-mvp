// Mesure d'audience du MVP avec Microsoft Clarity, seulement après accord.
//
// Même fonctionnement que sur la landing page (même projet Clarity, les
// visites du MVP portent l'étiquette `source = mvp`) :
// - rien n'est chargé tant que le visiteur n'a pas choisi ;
// - « Accepter » charge Clarity et lui transmet l'accord (API de consentement) ;
// - « Refuser » ne charge rien ; si Clarity tournait déjà, il est prévenu ;
// - le choix est gardé sur l'appareil.

export type ChoixMesure = 'accepte' | 'refuse'
type FonctionClarity = ((...args: unknown[]) => void) & { q?: unknown[][] }

declare global {
  interface Window {
    clarity?: FonctionClarity
  }
}

const CLE = 'pilpoil:mvp:mesure-audience'

/** L'identifiant du projet Clarity lu au build ; `null` hors MVP. */
export function lireIdClarity(): string | null {
  return import.meta.env.VITE_CLARITY_ID || null
}

export function lireChoix(stockage: Pick<Storage, 'getItem'> = localStorage): ChoixMesure | null {
  try {
    const v = stockage.getItem(CLE)
    return v === 'accepte' || v === 'refuse' ? v : null
  } catch {
    return null
  }
}

let charge = false

function chargerClarity(id: string) {
  if (charge) return
  charge = true
  // Extrait officiel de Clarity, réécrit lisiblement.
  const file: FonctionClarity = (...args: unknown[]) => {
    ;(file.q = file.q ?? []).push(args)
  }
  window.clarity = window.clarity ?? file
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`
  document.head.appendChild(script)
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
  window.clarity('set', 'source', 'mvp')
}

export function appliquerChoix(
  choix: ChoixMesure,
  id: string,
  stockage: Pick<Storage, 'setItem'> = localStorage,
) {
  try {
    stockage.setItem(CLE, choix)
  } catch {
    // Stockage indisponible : le bandeau reviendra à la prochaine visite.
  }
  if (choix === 'accepte') chargerClarity(id)
  else if (window.clarity) {
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
    window.clarity('consent', false)
  }
}

/** Un événement pour les entonnoirs de Clarity. Sans accord : rien. */
export function suivre(evenement: string) {
  window.clarity?.('event', evenement)
}
