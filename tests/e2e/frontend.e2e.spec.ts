import { expect, test } from '@playwright/test'

test.describe('Site', () => {
  test('sends a French browser to /fr', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'fr-BE' })
    const page = await context.newPage()
    await page.goto('http://localhost:3000/')
    await expect(page).toHaveURL(/\/fr$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('h1').first()).toHaveText('Alexandre Verrechia')
  })

  test('opens both worlds', async ({ page }) => {
    await page.goto('http://localhost:3000/en/ingenieur')
    await expect(page.getByRole('heading', { level: 1, name: 'Engineer' })).toBeVisible()
    await page.goto('http://localhost:3000/en/axiom')
    await expect(page.locator('#booking')).toBeAttached()
  })

  test('shows the localized 404', async ({ page }) => {
    const response = await page.goto('http://localhost:3000/fr/nulle-part')
    expect(response?.status()).toBe(404)
    await expect(page.getByText('Cette page n’existe pas.')).toBeVisible()
  })
})
