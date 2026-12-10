import { afterEach, describe, expect, it } from 'vitest'
import { appliquerChoix, lireChoix, suivre } from './mesure'

function stockage() {
  const donnees = new Map<string, string>()
  return {
    getItem: (k: string) => donnees.get(k) ?? null,
    setItem: (k: string, v: string) => void donnees.set(k, v),
  }
}

afterEach(() => {
  delete window.clarity
  document.head.querySelectorAll('script[src*="clarity.ms"]').forEach((s) => s.remove())
})

describe('mesure d’audience du MVP (Clarity, avec accord)', () => {
  it('ne charge rien tant que le visiteur n’a pas choisi', () => {
    expect(lireChoix(stockage())).toBeNull()
    suivre('essai')
    expect(document.head.querySelector('script[src*="clarity.ms"]')).toBeNull()
  })

  it('« Refuser » ne charge pas Clarity et garde le choix', () => {
    const s = stockage()
    appliquerChoix('refuse', 'abc', s)
    expect(lireChoix(s)).toBe('refuse')
    expect(document.head.querySelector('script[src*="clarity.ms"]')).toBeNull()
  })

  it('« Accepter » charge Clarity et lui transmet l’accord', () => {
    const s = stockage()
    appliquerChoix('accepte', 'abc', s)
    expect(lireChoix(s)).toBe('accepte')
    expect(
      document.head.querySelector('script[src="https://www.clarity.ms/tag/abc"]'),
    ).not.toBeNull()
    expect(window.clarity?.q?.[0]).toEqual([
      'consentv2',
      { ad_Storage: 'denied', analytics_Storage: 'granted' },
    ])
  })
})
