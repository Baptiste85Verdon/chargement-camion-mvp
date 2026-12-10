// Mode quai (cahier fonctionnel 4.5, capture 05) : le chargement se déroule
// étape par étape, sur tablette, à partir du vrai plan calculé.
import { expect, test } from '@playwright/test'
import { ouvrirPlan, sansErreurAxe } from './plan-aides'

test.describe('mode quai (4.5)', () => {
  test.use({ hasTouch: true, viewport: { width: 1194, height: 834 } })

  test('déroule le chargement étape par étape, puis le termine', async ({ page }) => {
    await ouvrirPlan(page)
    await page.getByRole('link', { name: 'Passer en mode quai' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mode quai')

    const titre = page.locator('.quai__etape-titre')
    await expect(titre).toHaveText(/^Étape 1 sur (\d+)$/)
    const total = Number((await titre.textContent())?.match(/sur (\d+)/)?.[1])
    await expect(page.getByText(`0 article chargé sur ${total}`)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Étape précédente' })).toBeDisabled()
    await sansErreurAxe(page)

    // Valider passe à l'étape suivante et fait avancer la progression.
    const valider = page.getByRole('button', { name: 'Valider l’étape' })
    await valider.click()
    await valider.click()
    await expect(titre).toHaveText(`Étape 3 sur ${total}`)
    await expect(page.getByText(`2 articles chargés sur ${total}`)).toBeVisible()
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')

    // Étape précédente : le dernier article chargé redevient à charger.
    await page.getByRole('button', { name: 'Étape précédente' }).click()
    await expect(titre).toHaveText(`Étape 2 sur ${total}`)

    // L'avancement est enregistré : on peut quitter le mode quai et revenir.
    await page.getByRole('link', { name: 'Quitter le mode quai' }).click()
    await page.getByRole('link', { name: 'Passer en mode quai' }).click()
    await expect(titre).toHaveText(`Étape 2 sur ${total}`)

    for (let i = 2; i <= total; i++) await valider.click()
    await expect(titre).toHaveText('Chargement terminé')
    await expect(page.getByText(`${total} articles chargés sur ${total}`)).toBeVisible()
    await sansErreurAxe(page)

    await page.getByRole('button', { name: 'Recommencer le chargement' }).click()
    await expect(titre).toHaveText(`Étape 1 sur ${total}`)
  })
})
