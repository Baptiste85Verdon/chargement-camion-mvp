import { describe, expect, it, vi } from 'vitest'
import { envoyerRetour } from './retours'

describe('envoi d’un retour de testeur', () => {
  it('ajoute une ligne dans la table retours, avec la clé publique', async () => {
    const envoi = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    await envoyerRetour(
      { type: 'probleme', message: '  Le calcul est lent  ', email: '', page: '/tournees/x/plan' },
      { url: 'https://projet.supabase.co', cle: 'sb_publishable_test' },
      envoi,
    )
    const [url, options] = envoi.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://projet.supabase.co/rest/v1/retours')
    expect((options.headers as Record<string, string>).apikey).toBe('sb_publishable_test')
    expect(JSON.parse(String(options.body))).toMatchObject({
      source: 'mvp',
      type: 'probleme',
      message: 'Le calcul est lent',
      email: null,
      page: '/tournees/x/plan',
    })
  })

  it('signale un envoi refusé', async () => {
    const envoi = vi.fn().mockResolvedValue(new Response(null, { status: 401 }))
    await expect(
      envoyerRetour(
        { type: 'bug', message: 'x', email: '', page: '/' },
        { url: 'https://p.supabase.co', cle: 'c' },
        envoi,
      ),
    ).rejects.toThrow('401')
  })
})
