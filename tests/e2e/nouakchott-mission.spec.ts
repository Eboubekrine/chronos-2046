import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { ARCHIVES } from '../../lib/museum-data'

const PROGRESS_KEY = 'chronos-2046:progress:v1'
const DEMO_KEY = 'chronos-2046:demo:v1'

async function missions(page: Page): Promise<string[]> {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key)
    return raw ? ((JSON.parse(raw) as { missions?: string[] }).missions ?? []) : []
  }, PROGRESS_KEY)
}

async function openMission(page: Page) {
  await page.addInitScript(() => localStorage.setItem('chronos-2046:intro-seen', '1'))
  await page.goto('/labo')
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('chronos-2046:intro-seen', '1')
    sessionStorage.clear()
  })
  await page.goto('/labo#nouakchott')
  await expect(page.getByRole('heading', { name: 'Mission : Construire Nouakchott 2046' })).toBeVisible()
}

const section = (page: Page) => page.locator('#nouakchott')
const slider = (page: Page, label: string) => section(page).getByRole('slider', { name: label, exact: true })
const validateBtn = (page: Page) => page.getByRole('button', { name: 'Valider mon plan' })
const live = (page: Page) => section(page).locator('[aria-live=polite]')

/** Règle un curseur au clavier : Home puis flèche droite `value` fois. */
async function setByKeyboard(page: Page, label: string, value: number) {
  const s = slider(page, label)
  await s.focus()
  await page.keyboard.press('Home')
  for (let i = 0; i < value; i++) await page.keyboard.press('ArrowRight')
  await expect(s).toHaveValue(String(value))
}

test.describe('Mission : Construire Nouakchott 2046', () => {
  test('contexte, avertissement de fiction et lien vers l’exposition visibles', async ({ page }) => {
    await openMission(page)
    await expect(section(page).getByText('Simulation pédagogique — pas une prévision.')).toBeVisible()
    await expect(section(page).getByRole('link', { name: /Découvrir l.exposition Nouakchott 2046/ })).toHaveAttribute('href', '/nouakchott-2046')
    await expect(section(page).getByRole('slider')).toHaveCount(6)
    await expect(live(page)).toHaveText(/Reste 100 points à répartir/)
  })

  test('clavier : un plan valide se valide et affiche les conséquences, la mission est inscrite au passeport', async ({ page }) => {
    await openMission(page)
    const plan: [string, number][] = [
      ['Énergie solaire', 15],
      ['Transports publics', 15],
      ['Protection côtière', 25],
      ["Gestion de l'eau", 20],
      ['Recyclage', 10],
      ['Éducation numérique', 15],
    ]
    for (const [label, v] of plan) await setByKeyboard(page, label, v)
    await expect(live(page)).toHaveText(/Budget complet : 100 points répartis/)
    await expect(validateBtn(page)).toHaveAttribute('aria-disabled', 'false')
    expect(await missions(page)).not.toContain('nouakchott')

    await validateBtn(page).focus()
    await page.keyboard.press('Enter')
    await expect(live(page)).toContainText('Mission « Construire Nouakchott 2046 » accomplie')
    const dims = section(page).locator('[data-dimension]')
    await expect(dims).toHaveCount(5)
    for (const d of await dims.all()) {
      await expect(d).toContainText(/Critique|Fragile|Correct|Solide/)
      await expect(d).toContainText('Pourquoi ?')
    }
    const notes = section(page).getByTestId('nk-notes').locator('li')
    expect(await notes.count()).toBeGreaterThanOrEqual(2)
    await expect(page.getByRole('heading', { name: 'Conséquences pour Nouakchott en 2046' })).toBeFocused()
    expect(await missions(page)).toEqual(['nouakchott'])

    await page.goto('/passeport')
    const entry = page.getByRole('link', { name: /Construire Nouakchott 2046/ })
    await expect(entry).toContainText('accomplie')
    await expect(entry).toHaveAttribute('href', '/labo#nouakchott')
    await page.reload()
    await expect(page.getByRole('link', { name: /Construire Nouakchott 2046/ })).toContainText('accomplie')
  })

  test('somme différente de 100 : message clair, aucun résultat, mission non accomplie', async ({ page }) => {
    await openMission(page)
    await setByKeyboard(page, 'Protection côtière', 99)
    await expect(section(page).getByText(/Plan non valide : Plan incomplet : il reste 1 point/)).toBeVisible()
    await validateBtn(page).click({ force: true }) // aria-disabled : le clic ne doit rien valider
    await expect(live(page)).toContainText('Plan non valide')
    await expect(section(page).locator('[data-dimension]')).toHaveCount(0)
    expect(await missions(page)).not.toContain('nouakchott')

    await setByKeyboard(page, 'Recyclage', 2) // 101
    await expect(live(page)).toHaveText(/Budget dépassé de 1 point/)
    await validateBtn(page).click({ force: true })
    await expect(section(page).locator('[data-dimension]')).toHaveCount(0)
    expect(await missions(page)).not.toContain('nouakchott')
  })

  test('les plans d’exemple illustrent des compromis (risque de submersion)', async ({ page }) => {
    await openMission(page)
    await page.getByRole('button', { name: 'Ville connectée' }).click()
    await validateBtn(page).click()
    await expect(section(page).getByTestId('nk-notes')).toContainText('Risque de submersion')
    await expect(section(page).locator('[data-dimension=resilience]')).toContainText('plafonnée')
    await page.getByRole('button', { name: 'Tout pour la digue' }).click()
    await expect(section(page).getByText(/Vous avez modifié la répartition depuis/)).toBeVisible()
  })

  test('mode démonstration : aucune écriture dans la progression réelle', async ({ page }) => {
    await openMission(page)
    const demo = JSON.stringify({ v: 1, restored: [{ id: ARCHIVES[0].id, at: '2026-01-01T00:00:00.000Z' }], visitedRooms: [], missions: [], capsule: null })
    await page.evaluate(([k, v]) => sessionStorage.setItem(k, v), [DEMO_KEY, demo])
    await page.reload()
    await page.getByRole('button', { name: 'Plan équilibré' }).click()
    await validateBtn(page).click()
    await expect(live(page)).toContainText('Mode démonstration')
    await expect(section(page).locator('[data-dimension]')).toHaveCount(5)
    expect(await page.evaluate((k) => localStorage.getItem(k), PROGRESS_KEY)).toBeNull()
  })

  test('axe : aucune violation sur /labo, résultats affichés', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openMission(page)
    await page.getByRole('button', { name: 'Plan équilibré' }).click()
    await validateBtn(page).click()
    await expect(section(page).locator('[data-dimension]')).toHaveCount(5)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map((v) => `${v.id} (${v.impact}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
  })

  test('320 px : pas de débordement horizontal, cibles de 44 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await openMission(page)
    await page.getByRole('button', { name: 'Oasis solaire' }).click()
    await validateBtn(page).click()
    await expect(section(page).locator('[data-dimension]')).toHaveCount(5)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const controls = [...(await section(page).getByRole('slider').all()), ...(await section(page).getByRole('button').all())]
    expect(controls.length).toBeGreaterThanOrEqual(6 + 12 + 4 + 2)
    for (const c of controls) {
      const box = await c.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
  })
})
