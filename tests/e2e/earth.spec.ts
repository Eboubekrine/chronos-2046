import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { ARCHIVES, TOTAL_ARCHIVES } from '../../lib/museum-data'
import { REGIONS } from '../../components/earth/earth-data'

async function open(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'reduce') {
  await page.addInitScript(() => localStorage.setItem('chronos-2046:intro-seen', '1'))
  await page.emulateMedia({ reducedMotion })
  await page.goto('/terre', { waitUntil: 'networkidle' })
}

test.describe('Terre 2046 : lentille', () => {
  test('curseur natif nommé, valeur textuelle explicite, utilisable au clavier', async ({ page }) => {
    await open(page)
    const slider = page.getByRole('slider', { name: /Lentille temporelle/ })
    await expect(slider).toBeVisible()
    await expect(slider).toHaveAttribute('type', 'range')
    await expect(slider).toHaveAttribute('aria-valuetext', /50 % du globe en 2046, scénario fictif, et 50 % en 2026, monde réel/)
    await slider.focus()
    await page.keyboard.press('Home')
    await expect(slider).toHaveAttribute('aria-valuetext', /^2026 seulement/)
    await page.keyboard.press('ArrowRight')
    await expect(slider).toHaveAttribute('aria-valuetext', /5 % du globe en 2046/)
    await page.keyboard.press('End')
    await expect(slider).toHaveAttribute('aria-valuetext', /^2046 seulement.*fictif/)
  })

  test('chaque région : faits sourcés avec liens sûrs, scénarios étiquetés', async ({ page }) => {
    await open(page)
    for (const r of REGIONS) {
      await page.getByRole('button', { name: r.label, exact: true }).click()
      await expect(page.getByRole('heading', { name: new RegExp(`Lentille · ${r.label}`) })).toBeVisible()
      const facts = page.locator('li[data-constat="fait"]')
      await expect(facts).toHaveCount(r.now.length)
      const scenarios = page.locator('li[data-constat="scenario"]')
      await expect(scenarios).toHaveCount(r.future.length)
      await expect(facts.first()).toContainText('Fait sourcé')
      await expect(scenarios.first()).toContainText('Scénario fictif')
      for (const f of r.now) {
        for (const s of f.sources) {
          const link = page.locator(`a[href="${s.url}"]`).first()
          await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
          await expect(link).toHaveAttribute('target', '_blank')
        }
      }
    }
  })

  test('sans mouvement réduit, le globe pivote vers la région choisie puis s’arrête (pas de rotation automatique)', async ({ page }) => {
    await open(page, 'no-preference')
    const svg = page.getByRole('img', { name: /Globe terrestre décoratif/ })
    const snap = async () => (await svg.innerHTML()).length + ':' + (await page.locator('svg path').first().getAttribute('d'))
    const before = await snap()
    await page.waitForTimeout(1200)
    expect(await snap()).toBe(before)
    await page.getByRole('button', { name: 'Océanie', exact: true }).click()
    await page.waitForTimeout(900)
    const after = await snap()
    expect(after).not.toBe(before)
    await page.waitForTimeout(800)
    expect(await snap()).toBe(after)
  })
})

test.describe('Terre 2046 : liste alternative', () => {
  test('toutes les archives, par continent, avec lien vers chaque exposition, au clavier', async ({ page }) => {
    await open(page)
    const list = page.locator('#liste-archives')
    await expect(list.getByRole('heading', { level: 3 })).toHaveCount(6)
    const links = list.locator('a[href^="/exposition/"]')
    await expect(links).toHaveCount(TOTAL_ARCHIVES)
    for (const a of ARCHIVES) await expect(list.locator(`a[href="/exposition/${a.id}"]`)).toHaveCount(1)
    // coordonnées au format officiel, jamais de signe négatif combiné à N/S/E/O
    const text = await list.innerText()
    expect(text).toMatch(/\d{2}\.\d{2}°[NS] · \d{2,3}\.\d{2}°[EO]/)
    expect(text).not.toMatch(/-\d+\.\d+°[NSEO]/)

    // lien d'accès direct puis tabulation vers la première exposition
    await page.getByRole('link', { name: /Aller à la liste des archives/ }).press('Enter')
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toHaveAttribute('href', /^\/exposition\//)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/exposition\//)
  })

  test('les filtres s’appliquent à la liste (équivalente au globe)', async ({ page }) => {
    await open(page)
    await page.getByLabel('Thème').selectOption('gaia')
    const gaia = ARCHIVES.filter((a) => a.room === 'gaia')
    await expect(page.locator('#liste-archives a[href^="/exposition/"]')).toHaveCount(gaia.length)
    await expect(page.getByRole('status').filter({ hasText: 'archives sur' })).toHaveText(`${gaia.length} archives sur ${TOTAL_ARCHIVES}`)
    await expect(page.getByRole('img', { name: new RegExp(`${gaia.length} archives affichées`) })).toBeVisible()
  })
})

test.describe('Terre 2046 : mobile 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  test('pas de défilement horizontal, cibles ≥ 44 px, globe redimensionné', async ({ page }) => {
    await open(page)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const globe = await page.getByRole('img', { name: /Globe terrestre décoratif/ }).boundingBox()
    expect(globe!.width).toBeLessThanOrEqual(320)
    expect(globe!.width).toBeGreaterThan(200)

    const small: string[] = []
    const targets = page.locator('main button, main select, main input[type="range"], #liste-archives a, main a[href^="/exposition/"]')
    for (const el of await targets.all()) {
      const b = await el.boundingBox()
      if (b && (b.height < 43.5 || b.width < 43.5)) small.push(`${await el.evaluate((n) => n.outerHTML.slice(0, 80))} ${b.width}x${b.height}`)
    }
    expect(small).toEqual([])
  })
})

test('axe : aucune violation critique ou sérieuse sur /terre (320 px et bureau)', async ({ page }) => {
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 })
    await open(page)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    const blocking = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    expect(
      blocking.map((v) => `${width}px ${v.id} (${v.impact}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([])
    if (violations.length) console.log('terre', width, violations.map((v) => `${v.id}:${v.impact}`).join(', '))
  }
})
