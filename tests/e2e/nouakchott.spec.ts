import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { NK_THEMES } from '../../lib/nouakchott-data'

async function open(page: Page) {
  await page.addInitScript(() => localStorage.setItem('chronos-2046:intro-seen', '1'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/nouakchott-2046', { waitUntil: 'networkidle' })
}

test.describe('Nouakchott 2046', () => {
  test('titre, huit thèmes, faits et fictions étiquetés', async ({ page }) => {
    await open(page)
    await expect(page.getByRole('heading', { level: 1, name: /Les villes de demain/ })).toBeVisible()
    for (const t of NK_THEMES) {
      await expect(page.getByRole('heading', { level: 2, name: new RegExp(t.title) })).toBeVisible()
    }
    await expect(page.locator('[data-nk="fiction"]')).toHaveCount(NK_THEMES.length * 2)
    await expect(page.locator('[data-future="preoccupant"]').first()).toContainText('Futur préoccupant — fiction')
    await expect(page.locator('[data-future="resilient"]').first()).toContainText('Futur résilient — fiction')
    await expect(page.locator('[data-nk="fiction"]').first()).toContainText('Scénario fictif')
    await expect(page.getByText('Illustration artistique', { exact: false })).toBeVisible()
    for (const a of await page.locator('[data-nk="fait"] a[target="_blank"]').all()) {
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer')
      await expect(a).toHaveAttribute('href', /^https:\/\//)
    }
    await expect(page.locator('main main')).toHaveCount(0)
    await expect(page.getByRole('link', { name: /Construire Nouakchott 2046 dans le Future Lab/ })).toHaveAttribute('href', '/labo')
  })

  test('choix du futur au clavier, par thème puis pour toute l’exposition', async ({ page }) => {
    await open(page)
    const theme = page.locator('[data-theme-futures="eau"]')
    const preoccupant = theme.locator('[data-future="preoccupant"]')
    const resilient = theme.locator('[data-future="resilient"]')
    await expect(preoccupant).toBeVisible()
    await expect(resilient).toBeVisible()

    const group = page.getByRole('group', { name: /Futur affiché · Gestion de l’eau/ })
    const both = group.getByRole('radio', { name: 'Comparer les deux' })
    await both.focus()
    await page.keyboard.press('ArrowRight')
    await expect(group.getByRole('radio', { name: 'Futur préoccupant' })).toBeChecked()
    await expect(theme).toHaveAttribute('data-view', 'preoccupant')
    await expect(preoccupant).toBeVisible()
    await expect(resilient).toBeHidden()
    await page.keyboard.press('ArrowRight')
    await expect(group.getByRole('radio', { name: 'Futur résilient' })).toBeChecked()
    await expect(resilient).toBeVisible()
    await expect(preoccupant).toBeHidden()

    const global = page.getByRole('group', { name: /Afficher pour toute l’exposition/ })
    await global.getByRole('radio', { name: 'Comparer les deux' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(global.getByRole('radio', { name: 'Futur résilient' })).toBeChecked()
    await expect(page.locator('[data-theme-futures][data-view="resilient"]')).toHaveCount(NK_THEMES.length)
    await expect(page.locator('[data-future-global] [aria-live="polite"]')).toContainText('Futur résilient affiché')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(global.getByRole('radio', { name: 'Comparer les deux' })).toBeChecked()
    await expect(page.locator('[data-theme-futures][data-view="both"]')).toHaveCount(NK_THEMES.length)
  })

  test('axe : aucune violation (WCAG 2.2 AA)', async ({ page }) => {
    await open(page)
    await page.waitForTimeout(500)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => `${v.id} (${v.impact}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
  })

  test('aucun débordement horizontal à 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await open(page)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test.describe('Nouakchott 2046 sans JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('les deux futurs de chaque thème sont lisibles', async ({ page }) => {
    await page.goto('/nouakchott-2046')
    await expect(page.getByRole('heading', { level: 1, name: /Les villes de demain/ })).toBeVisible()
    for (const t of NK_THEMES) {
      await expect(page.getByText(t.futures.preoccupant.text)).toBeVisible()
      await expect(page.getByText(t.futures.resilient.text)).toBeVisible()
      await expect(page.getByText(t.facts[0].text)).toBeVisible()
    }
  })
})
