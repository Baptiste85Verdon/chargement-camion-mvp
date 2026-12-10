// Glisser-déposer d'un article dans le plan (étape P2-6 ; cahier technique
// 5.1, 5.2 et 5.7). Même contrôle et même enregistrement que le clavier : le
// glisser n'est qu'une autre façon de proposer une position.
import { expect, type Locator, type Page, test } from '@playwright/test'
import { cadre, ouvrirPlan, sansErreurAxe } from './plan-aides'

/** Centre d'un élément à l'écran. */
async function centre(l: Locator) {
  const b = await l.boundingBox()
  if (!b) throw new Error('élément invisible')
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}

/** Glisse à la souris, par petits pas, de `dx`, `dy` pixels. */
async function glisserSouris(page: Page, l: Locator, dx: number, dy: number) {
  const { x, y } = await centre(l)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 12 })
  return { lacher: () => page.mouse.up() }
}

test.describe('glisser-déposer un article (5.1, 5.2)', () => {
  test('à la souris : tiré hors de la caisse, l’article s’arrête à la paroi, sans erreur axe-core', async ({
    page,
  }) => {
    await ouvrirPlan(page)
    const dessus = cadre(page, 'Vue de dessus')
    const article = dessus.getByRole('button', { name: /^A10,/ })

    // Bien au-delà de la paroi, vers le bas de l'écran : il reste dans la caisse (MVP).
    const geste = await glisserSouris(page, article, 0, 2000)
    const bandeau = page.locator('.bandeau-en-cours')
    await expect(bandeau).toContainText('Déplacement de A10')
    await expect(bandeau).not.toContainText('hors de la caisse')
    await expect(dessus.locator('.calque__bouton--permis, .calque__bouton--refuse')).toHaveCount(1)
    await sansErreurAxe(page)
    await geste.lacher()

    // Au lâcher : contrôlé comme au clavier, jamais « hors de la caisse ».
    await expect(page.locator('.bandeau-en-cours')).toHaveCount(0)
    await expect(page.locator('.bandeau-refus', { hasText: 'hors de la caisse' })).toHaveCount(0)
  })

  test('à la souris : un petit déplacement permis est enregistré', async ({ page }) => {
    await ouvrirPlan(page)
    const statut = page.getByRole('status').filter({ hasText: 'enregistré' })
    // Aimantation coupée : le geste n'est pas recollé à sa place de départ.
    await page.getByRole('switch', { name: 'Aimantation' }).click()

    // Un article de la vue de dessus qu'on peut pousser un peu vers les portes.
    const dessus = cadre(page, 'Vue de dessus')
    const boutons = dessus.locator('.calque__bouton')
    const n = await boutons.count()
    let enregistre = false
    for (let i = 0; i < n && !enregistre; i++) {
      const b = boutons.nth(i)
      const geste = await glisserSouris(page, b, 6, 0)
      const permis = await page.locator('.calque__bouton--permis').count()
      await geste.lacher()
      if (permis) {
        await expect(statut).toContainText('déplacé. Le plan est enregistré.')
        await expect(page.locator('.entete-page')).toContainText('ajustée à la main')
        enregistre = true
      }
    }
    expect(enregistre).toBe(true)
  })

  test('un simple clic sélectionne toujours l’article', async ({ page }) => {
    await ouvrirPlan(page)
    const article = cadre(page, 'Vue de dessus').getByRole('button', { name: /^A10,/ })
    await article.click()
    await expect(article).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.bandeau-en-cours')).toHaveCount(0)
  })
})

test.describe('glisser-déposer au toucher', () => {
  test.use({ hasTouch: true })

  test('un doigt glisse l’article, le lâcher le contrôle', async ({ page }) => {
    await ouvrirPlan(page)
    const article = cadre(page, 'Vue de dessus').getByRole('button', { name: /^A10,/ })
    const { x, y } = await centre(article)
    const cdp = await page.context().newCDPSession(page)
    const toucher = (type: 'touchStart' | 'touchMove' | 'touchEnd', px: number, py: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }],
      })
    await toucher('touchStart', x, y)
    for (let i = 1; i <= 10; i++) await toucher('touchMove', x, y + i * 200)
    await expect(page.locator('.bandeau-en-cours')).toContainText('Déplacement de A10')
    await toucher('touchEnd', x, y + 2000)
    await expect(page.locator('.bandeau-en-cours')).toHaveCount(0)
  })
})
