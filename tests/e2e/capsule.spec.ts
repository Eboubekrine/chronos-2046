import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type Request } from '@playwright/test'

const KEY = 'chronos-2046:progress:v1'

const A = {
  problem: "L'accès à l'eau potable dans les villages du Sahel",
  innovation: "Des tours qui récoltent l'humidité de l'air la nuit",
  action: 'Créer un club scientifique dans mon lycée',
  signature: 'Awa, Dakar',
}

const field = (page: Page, name: RegExp) => page.getByRole('textbox', { name })
const PROBLEM = /Quel problème/
const INNOVATION = /Quelle innovation/
const ACTION = /Quelle action/
const SEAL = (page: Page) => page.getByRole('button', { name: 'Sceller la capsule' })
const heading = (page: Page) => page.getByRole('heading', { name: /Votre message est scellé/ })

async function fillAll(page: Page, over: Partial<typeof A> = {}) {
  const v = { ...A, ...over }
  await field(page, PROBLEM).fill(v.problem)
  await field(page, INNOVATION).fill(v.innovation)
  await field(page, ACTION).fill(v.action)
  await field(page, /Signature/).fill(v.signature)
}

const progress = async (page: Page) => JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY)) ?? 'null')

/** Écrit et scelle (sans cérémonie : mouvement réduit). */
async function sealQuick(page: Page, over: Partial<typeof A> = {}) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/capsule')
  await fillAll(page, over)
  await SEAL(page).click()
  await expect(heading(page)).toBeVisible()
}

test.describe('Capsule : écrire, sceller, retrouver, exporter, effacer', () => {
  test('cycle complet avec la cérémonie, la persistance et le Dialog de réinitialisation', async ({ page }) => {
    await page.goto('/capsule')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Écrivez à 2046')
    await expect(page.getByText('Rien ne quitte cet appareil.')).toBeVisible()
    expect(await progress(page)).toBeNull()

    await fillAll(page)
    // Rien n'est écrit ni validé avant le scellement.
    expect(await progress(page)).toBeNull()
    await SEAL(page).click()

    // Cérémonie : le focus reste dans la page (bouton « Passer »), une seule annonce role=status.
    const skip = page.getByRole('button', { name: "Passer l'animation" })
    await expect(skip).toBeFocused()
    await expect(page.getByRole('status')).toHaveCount(1)
    await expect(page.getByRole('status')).toContainText('Capsule scellée')
    await expect(page.getByRole('textbox')).toHaveCount(0)
    // La capsule est enregistrée dès le scellement, la mission aussi.
    const stored = await progress(page)
    expect(stored.missions).toContain('capsule')
    expect(stored.capsule.problem).toBe(A.problem)
    expect(stored.capsule.signature).toBe(A.signature)
    expect(stored.capsule.code).toMatch(/^CHR-[A-Z0-9]{4}-2046$/)

    // Fin de la cérémonie (sans passer) : focus sur le résultat.
    await expect(heading(page)).toBeFocused({ timeout: 8000 })
    await expect(page.getByText(A.innovation)).toBeVisible()
    await expect(page.getByText('Signé : Awa, Dakar')).toBeVisible()
    await expect(page.getByRole('status')).toHaveCount(1)
    const code = stored.capsule.code as string
    await expect(page.getByText(code, { exact: true })).toBeVisible()

    // Rechargement : la capsule est retrouvée, sans formulaire ni cérémonie.
    await page.reload()
    await expect(heading(page)).toBeVisible()
    await expect(page.getByText(code, { exact: true })).toBeVisible()
    await expect(page.getByRole('textbox')).toHaveCount(0)

    // Réinitialisation via Dialog : annulation (Échap) puis confirmation.
    const trigger = page.getByRole('button', { name: 'Effacer ma capsule' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Effacer votre capsule ?' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Annuler' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    expect((await progress(page)).capsule.code).toBe(code)

    await trigger.click()
    await page.getByRole('dialog').getByRole('button', { name: 'Effacer la capsule' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Écrire ma capsule' })).toBeFocused()
    await expect(field(page, PROBLEM)).toHaveValue('')
    const after = await progress(page)
    expect(after.capsule).toBeNull()
    expect(after.missions).not.toContain('capsule')
  })

  test('effacer la capsule conserve archives, salles et autres missions', async ({ page }) => {
    await page.addInitScript(() => {
      if (localStorage.getItem('chronos-2046:progress:v1')) return
      localStorage.setItem(
        'chronos-2046:progress:v1',
        JSON.stringify({
          v: 1,
          restored: [{ id: 'grande-muraille-verte', at: '2026-01-01T00:00:00.000Z' }],
          visitedRooms: ['gaia'],
          missions: ['lab', 'capsule'],
          capsule: { code: 'CHR-TEST-2046', problem: 'p', innovation: 'i', action: 'a', signature: 's', sealedAt: '2026-01-01T00:00:00.000Z' },
        }),
      )
    })
    await page.goto('/capsule')
    await page.getByRole('button', { name: 'Effacer ma capsule' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Effacer la capsule' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
    const after = await progress(page)
    expect(after.capsule).toBeNull()
    expect(after.restored).toHaveLength(1)
    expect(after.visitedRooms).toEqual(['gaia'])
    expect(after.missions).toEqual(['lab'])
  })

  test('« Passer l’animation » ramène au résultat', async ({ page }) => {
    await page.goto('/capsule')
    await fillAll(page)
    await SEAL(page).click()
    await page.getByRole('button', { name: "Passer l'animation" }).click()
    await expect(heading(page)).toBeFocused()
  })

  test('mouvement réduit : pas de cérémonie, annonce unique et focus sur le résultat', async ({ page }) => {
    await sealQuick(page)
    await expect(page.getByRole('button', { name: "Passer l'animation" })).toHaveCount(0)
    await expect(heading(page)).toBeFocused()
    await expect(page.getByRole('status')).toHaveCount(1)
    await expect(page.getByRole('status')).toContainText('Capsule scellée. Code CHR-')
    expect((await progress(page)).missions).toContain('capsule')
  })

  test('nouvelle capsule : remplacement annoncé, annulation possible', async ({ page }) => {
    await sealQuick(page)
    const first = (await progress(page)).capsule.code as string
    await page.getByRole('button', { name: 'Écrire une nouvelle capsule' }).click()
    await expect(page.getByRole('heading', { name: 'Écrire ma capsule' })).toBeFocused()
    await expect(page.getByText(`remplacera la capsule actuelle (${first})`)).toBeVisible()
    await page.getByRole('button', { name: 'Annuler, garder ma capsule' }).click()
    await expect(heading(page)).toBeVisible()
    expect((await progress(page)).capsule.code).toBe(first)

    await page.getByRole('button', { name: 'Écrire une nouvelle capsule' }).click()
    await fillAll(page, { problem: 'Un second message' })
    await SEAL(page).click()
    await expect(page.getByText('Un second message')).toBeVisible()
    expect((await progress(page)).capsule.code).not.toBe(first)
  })
})

test.describe('Formulaire accessible', () => {
  test('erreurs textuelles associées, mission non validée tant que rien n’est scellé', async ({ page }) => {
    await page.goto('/capsule')
    await field(page, ACTION).fill('   ') // des espaces ne comptent pas comme une réponse
    await SEAL(page).click()

    for (const name of [PROBLEM, INNOVATION, ACTION]) {
      const f = field(page, name)
      await expect(f).toHaveAttribute('aria-invalid', 'true')
      const ids = (await f.getAttribute('aria-describedby'))!.split(' ')
      expect(ids).toHaveLength(2)
      await expect(page.locator(`#${ids[1]}`)).toContainText('Erreur : cette réponse est obligatoire')
      await expect(page.locator(`#${ids[0]}`)).toContainText('500 caractères au maximum')
    }
    await expect(field(page, PROBLEM)).toBeFocused()
    expect(await progress(page)).toBeNull() // ni capsule ni mission

    await field(page, PROBLEM).fill('Un problème')
    await expect(field(page, PROBLEM)).not.toHaveAttribute('aria-invalid', 'true')
    await expect(field(page, INNOVATION)).toHaveAttribute('aria-invalid', 'true')
    expect(await progress(page)).toBeNull()
  })

  test('les longueurs sont bornées à 500 et 60 caractères', async ({ page }) => {
    await page.goto('/capsule')
    const long = 'x'.repeat(600)
    await field(page, PROBLEM).fill(long)
    await field(page, /Signature/).fill(long)
    await expect(field(page, PROBLEM)).toHaveJSProperty('value', 'x'.repeat(500))
    await expect(page.getByText('500/500')).toHaveCount(1)
    await expect(field(page, /Signature/)).toHaveJSProperty('value', 'x'.repeat(60))
    // Le compteur visuel est masqué aux lecteurs d'écran ; l'annonce n'a lieu qu'aux seuils.
    await expect(page.getByRole('status')).toContainText('limite de 500 caractères atteinte')
  })

  test('clavier seul : tout se remplit et se scelle sans souris', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/capsule')
    await field(page, PROBLEM).focus()
    await page.keyboard.type('Le froid des nuits')
    await page.keyboard.press('Tab')
    await page.keyboard.type('Une couverture solaire')
    await page.keyboard.press('Tab')
    await page.keyboard.type('Isoler ma maison')
    await page.keyboard.press('Tab')
    await expect(field(page, /Signature/)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(SEAL(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(heading(page)).toBeFocused()
    await expect(page.getByText('Le froid des nuits')).toBeVisible()
    expect((await progress(page)).capsule.signature).toBe('Explorateur·rice anonyme')
  })

  test('les contenus sont échappés (aucun HTML injecté), même si le stockage est altéré', async ({ page }) => {
    const payload = '<img src=x onerror="window.__xss=1"><script>window.__xss=1</script><b>gras</b>'
    await sealQuick(page, { problem: payload })
    await expect(page.getByText(payload, { exact: true })).toBeVisible()
    await expect(page.locator('article img, article script, article b')).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined()

    // Stockage altéré à la main : valeurs hostiles et date invalide, rendu sûr et sans plantage.
    await page.evaluate((k) => {
      const s = JSON.parse(localStorage.getItem(k)!)
      s.capsule.code = '"><img src=x onerror="window.__xss=1">'
      s.capsule.sealedAt = 'pas une date'
      s.capsule.signature = '<svg onload="window.__xss=1">'
      localStorage.setItem(k, JSON.stringify(s))
    }, KEY)
    await page.reload()
    await expect(heading(page)).toBeVisible()
    await expect(page.getByText('date inconnue').first()).toBeVisible()
    await expect(page.locator('article img, article svg[onload]')).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined()
  })
})

test.describe('Confidentialité : rien ne quitte l’appareil', () => {
  test('aucune requête sortante ni écriture réseau pendant l’écriture, le scellement et l’export', async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/capsule', { waitUntil: 'networkidle' })

    const seen: Request[] = []
    page.on('request', (r) => seen.push(r))
    await fillAll(page)
    await SEAL(page).click()
    await expect(heading(page)).toBeVisible()
    await page.getByRole('button', { name: 'Copier le texte' }).click()
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: /Télécharger/ }).click()
    await download
    await page.waitForTimeout(500)

    const origin = new URL(page.url()).origin
    // Seuls les préchargements de pages du musée (RSC, GET) peuvent exister ; aucun autre fetch/XHR/beacon.
    const offending = seen.filter((r) => {
      const u = new URL(r.url())
      if (u.protocol === 'blob:' || u.protocol === 'data:') return false
      if (u.origin !== origin) return true
      if (r.method() !== 'GET' || r.postData()) return true
      return ['fetch', 'xhr', 'websocket', 'eventsource', 'ping'].includes(r.resourceType()) && !u.search.includes('_rsc=')
    })
    expect(offending.map((r) => `${r.method()} ${r.url()}`)).toEqual([])
    // Et jamais le texte de la capsule dans une URL.
    expect(seen.some((r) => r.url().includes(encodeURIComponent(A.problem.slice(0, 12))))).toBe(false)
  })

  test('stockage indisponible : message non bloquant, la capsule se scelle et s’exporte quand même', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('quota', 'QuotaExceededError')
      }
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/capsule')
    await expect(page.getByText(/Le stockage local de ce navigateur est indisponible/)).toBeVisible()
    await fillAll(page)
    await SEAL(page).click()
    await expect(heading(page)).toBeVisible()
    await expect(page.getByRole('status')).toContainText('stockage local est indisponible')
    await expect(page.getByRole('button', { name: /Télécharger/ })).toBeEnabled()
  })
})

test.describe('Exports locaux', () => {
  test('copie dans le presse-papiers et fichier texte téléchargé', async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await sealQuick(page)
    const code = (await progress(page)).capsule.code as string

    await page.getByRole('button', { name: 'Copier le texte' }).click()
    await expect(page.locator('#capsule-export').locator('xpath=..').getByText('Texte de la capsule copié dans le presse-papiers.')).toBeVisible()
    await expect(page.getByRole('status')).toContainText('copié dans le presse-papiers')
    const clip = await page.evaluate(() => navigator.clipboard.readText())
    expect(clip).toContain(`Code : ${code}`)
    expect(clip).toContain(A.problem)
    expect(clip).toContain(A.action)
    expect(clip).toContain('Signée : Awa, Dakar')

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Télécharger/ }).click(),
    ])
    expect(download.suggestedFilename()).toBe(`capsule-${code}.txt`)
    const path = await download.path()
    const { readFile } = await import('node:fs/promises')
    const body = await readFile(path, 'utf8')
    expect(body).toContain(A.innovation)
    expect(body).toContain('Cette capsule a été écrite et enregistrée uniquement sur votre appareil')
    await expect(page.getByRole('status')).toContainText(`capsule-${code}.txt`)
  })

  test('échec du presse-papiers : message d’erreur et texte sélectionné à copier à la main', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('refusé')) }, configurable: true })
    })
    await sealQuick(page)
    await page.getByRole('button', { name: 'Copier le texte' }).click()
    await expect(page.getByText(/La copie automatique a échoué/).first()).toBeVisible()
    const manual = page.getByRole('textbox', { name: /à copier à la main/ })
    await expect(manual).toBeFocused()
    await expect(manual).toHaveValue(new RegExp(A.problem))
    expect(await manual.evaluate((el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart)).toBeGreaterThan(50)
    await expect(page.getByRole('status')).toContainText('La copie automatique a échoué')
  })
})

test.describe('Mise en page et accessibilité', () => {
  test('320 px : aucun débordement horizontal (formulaire, erreurs, capsule scellée, dialogue)', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    await page.goto('/capsule')
    expect(await overflow()).toBeLessThanOrEqual(0)
    await SEAL(page).click()
    expect(await overflow()).toBeLessThanOrEqual(0)
    await fillAll(page, { problem: 'M'.repeat(480), signature: 'S'.repeat(60) })
    await SEAL(page).click()
    await expect(heading(page)).toBeVisible()
    expect(await overflow()).toBeLessThanOrEqual(0)
    await page.getByRole('button', { name: 'Effacer ma capsule' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(await overflow()).toBeLessThanOrEqual(0)
    await ctx.close()
  })

  test('cibles interactives d’au moins 44 px', async ({ page }) => {
    await sealQuick(page)
    await page.getByRole('button', { name: 'Écrire une nouvelle capsule' }).click()
    const small: string[] = []
    const check = async () => {
      const all = await page.locator('main button, main a, main input, main textarea').all()
      for (const el of all) {
        if (!(await el.isVisible())) continue
        const box = await el.boundingBox()
        if (box && (box.height < 43.5 || box.width < 43.5)) small.push(`${(await el.textContent())?.trim().slice(0, 30)} ${Math.round(box.width)}x${Math.round(box.height)}`)
      }
    }
    await check()
    await page.getByRole('button', { name: 'Annuler, garder ma capsule' }).click()
    await check()
    expect(small).toEqual([])
  })

  for (const state of ['formulaire', 'erreurs', 'scellée', 'dialogue'] as const) {
    test(`axe : aucune violation critique ou sérieuse (${state})`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('chronos-2046:intro-seen', '1'))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/capsule', { waitUntil: 'networkidle' })
      if (state === 'erreurs') await SEAL(page).click()
      if (state === 'scellée' || state === 'dialogue') {
        await fillAll(page)
        await SEAL(page).click()
        await expect(heading(page)).toBeVisible()
      }
      if (state === 'dialogue') {
        await page.getByRole('button', { name: 'Effacer ma capsule' }).click()
        await expect(page.getByRole('dialog')).toBeVisible()
      }
      await page.waitForTimeout(400)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      const blocking = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
      expect(
        blocking.map((v) => `${v.id} (${v.impact}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`),
      ).toEqual([])
      if (violations.length) console.log('capsule', state, violations.map((v) => `${v.id}:${v.impact}`).join(', '))
    })
  }
})
