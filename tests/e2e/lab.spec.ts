import { expect, test, type Page } from '@playwright/test'

const PROGRESS_KEY = 'chronos-2046:progress:v1'

async function missions(page: Page): Promise<string[]> {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key)
    return raw ? ((JSON.parse(raw) as { missions?: string[] }).missions ?? []) : []
  }, PROGRESS_KEY)
}

async function openLab(page: Page) {
  await page.goto('/labo')
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lab')
}

const slider = (page: Page, label: string) => page.getByRole('slider', { name: label })
const saveButton = (page: Page) => page.getByRole('button', { name: 'Enregistrer ce futur' })

test.describe('Future Lab', () => {
  test('aucun score global et six indicateurs avec compromis', async ({ page }) => {
    await openLab(page)
    await expect(page.getByText(/Indice d.espérance/i)).toHaveCount(0)
    await expect(page.getByText(/Simulation fictive et pédagogique/)).toBeVisible()
    const items = page.locator('#lab-indicators ~ ul > li')
    await expect(items).toHaveCount(6)
    for (const li of await items.all()) await expect(li.locator('p').last()).not.toBeEmpty()
  })

  test('un mouvement de curseur ne valide pas la mission', async ({ page }) => {
    await openLab(page)
    await slider(page, 'Santé').fill('40')
    await expect(page.getByText('60 / 100 restantes')).toBeVisible()
    expect(await missions(page)).not.toContain('lab')
  })

  test('le budget est plafonné à 100 et l’enregistrement est bloqué tant que la somme n’est pas 100', async ({ page }) => {
    await openLab(page)
    await slider(page, 'Santé').fill('100')
    await expect(page.getByText('0 / 100 restantes')).toBeVisible()
    await slider(page, 'Éducation').fill('50')
    await expect(slider(page, 'Éducation')).toHaveValue('0')

    await slider(page, 'Santé').fill('60')
    await expect(saveButton(page)).toHaveAttribute('aria-disabled', 'true')
    await expect(page.getByText(/Répartissez encore 40 unités/)).toBeVisible()
    await saveButton(page).click({ force: true }) // aria-disabled : le clic ne doit rien enregistrer
    expect(await missions(page)).not.toContain('lab')
    await expect(page.getByText(/Futur A/)).toHaveCount(0)
  })

  test('une simulation valide enregistrée valide la mission', async ({ page }) => {
    await openLab(page)
    await page.getByRole('button', { name: 'Équilibre' }).click()
    await expect(page.getByText('0 / 100 restantes')).toBeVisible()
    expect(await missions(page)).not.toContain('lab')
    await saveButton(page).click()
    await expect(page.locator('[role=status]')).toContainText('Futur A enregistré')
    expect(await missions(page)).toContain('lab')
    await expect(page.getByText('Mission du Laboratoire accomplie.')).toBeVisible()
  })

  test('comparaison de deux futurs enregistrés', async ({ page }) => {
    await openLab(page)
    await page.getByRole('button', { name: 'Équilibre' }).click()
    await saveButton(page).click()
    await page.getByRole('button', { name: 'Sobriété verte' }).click()
    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: /Comparaison : Futur A puis Futur B/ })).toBeVisible()
  })

  test('clavier : les flèches modifient la valeur', async ({ page }) => {
    await openLab(page)
    const s = slider(page, 'Technologie')
    await s.focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(s).toHaveValue('2')
    await page.keyboard.press('ArrowLeft')
    await expect(s).toHaveValue('1')
  })

  test('320 px : pas de débordement horizontal, cibles de 44 px minimum', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await openLab(page)
    await page.getByRole('button', { name: 'Équilibre' }).click()
    await saveButton(page).click()
    await page.getByRole('button', { name: 'Tout technologique' }).click()
    await saveButton(page).click()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const controls = [
      ...(await page.getByRole('slider').all()),
      ...(await page.getByRole('button', { name: /Équilibre|Tout technologique|Sobriété verte|Réinitialiser|Enregistrer/ }).all()),
    ]
    expect(controls.length).toBeGreaterThanOrEqual(10)
    for (const c of controls) {
      const box = await c.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
  })
})
