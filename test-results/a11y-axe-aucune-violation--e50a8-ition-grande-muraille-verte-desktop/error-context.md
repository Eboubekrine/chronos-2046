# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: a11y.spec.ts >> axe : aucune violation critique ou sérieuse (WCAG 2.2 AA, règles axe) >> /exposition/grande-muraille-verte
- Location: tests/e2e/a11y.spec.ts:8:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "color-contrast (serious) : .border-t.border-cyan\\/30.pt-6:nth-child(1) > .text-6xl.text-cyan\\/40.font-bold | .border-t.border-cyan\\/30.pt-6:nth-child(2) > .text-6xl.text-cyan\\/40.font-bold",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - link "Aller au contenu" [ref=e3] [cursor=pointer]:
      - /url: "#contenu"
    - banner [ref=e4]:
      - generic [ref=e5]:
        - link "CHRONOS 2046" [ref=e6] [cursor=pointer]:
          - /url: /musee
        - link "Mémoire restaurée 0% , 0 archives sur 20. Ouvrir le passeport." [ref=e13] [cursor=pointer]:
          - /url: /passeport
          - generic [ref=e14]: Mémoire restaurée
          - generic [ref=e36]: 0%
          - generic [ref=e37]: ", 0 archives sur 20. Ouvrir le passeport."
        - button "Explorer" [ref=e38]
    - main [ref=e40]:
      - article [ref=e43]:
        - generic [ref=e44]:
          - img "Passerelle vitrée traversant une forêt tropicale sous une voûte de béton, où des visiteurs marchent parmi de grands arbres" [ref=e45]
          - generic [ref=e60]:
            - generic [ref=e61]:
              - navigation "Fil d'Ariane" [ref=e62]:
                - link "Hall" [ref=e63] [cursor=pointer]:
                  - /url: /musee
                - text: /
                - link "GAÏA" [ref=e64] [cursor=pointer]:
                  - /url: /salles/gaia
                - text: / Archive 01
              - paragraph [ref=e65]: Illustration générée
            - generic [ref=e66]:
              - generic [ref=e67]:
                - generic [aria-hidden] [ref=e68]: ◆
                - text: Fait historique
              - generic [ref=e69]: ID CHR-2007-001 · Sahel, de Dakar à Djibouti
            - paragraph [ref=e70]: "2007"
            - heading "La Grande Muraille Verte" [level=1] [ref=e71]
            - paragraph [ref=e72]: Lancée en 2007 par l'Union africaine, l'initiative vise à restaurer les terres dégradées dans plus de vingt pays africains, dont la Mauritanie.
        - generic [ref=e73]:
          - generic [ref=e74]:
            - generic [ref=e75]:
              - paragraph [ref=e76]: 01 · Le problème
              - paragraph [ref=e77]: La désertification menace la sécurité alimentaire de millions de personnes et pousse à l’exode des populations rurales.
            - generic [ref=e78]:
              - paragraph [ref=e79]: 02 · La découverte
              - paragraph [ref=e80]: Plutôt qu'un simple mur d'arbres, la Grande Muraille Verte est conçue comme une mosaïque de pratiques de restauration des terres adaptées à chaque territoire.
          - generic [ref=e81]:
            - paragraph [ref=e82]: 03 · Le mécanisme
            - list [ref=e83]:
              - listitem [ref=e84]:
                - text: "01"
                - paragraph [ref=e85]: Restauration des terres dégradées, adaptée à chaque territoire.
              - listitem [ref=e86]:
                - text: "02"
                - paragraph [ref=e87]: Mise en œuvre coordonnée entre les États africains participants.
          - generic [ref=e88]:
            - generic [ref=e89]:
              - paragraph [ref=e90]: 04 · Les contributeurs
              - paragraph [ref=e91]: Union africaine, États africains participants, agriculteurs, coopératives et partenaires techniques dont la CNULCD.
            - generic [ref=e92]:
              - paragraph [ref=e93]: 05 · Impact sur l'humanité
              - paragraph [ref=e94]: L’objectif affiché est de restaurer 100 millions d’hectares de terres dégradées d’ici 2030 ; les résultats varient selon les pays et l’objectif reste un immense défi.
          - region "Fragment endommagé" [ref=e95]:
            - generic [ref=e96]:
              - heading "Fragment endommagé" [level=2] [ref=e97]
              - paragraph [ref=e98]: Vous avez parcouru cette archive. Rendez-la à la mémoire de l’humanité.
              - paragraph [ref=e99]: Salle GAÏA · 0/3 archives restaurées
              - button "Restaurer l'archive" [ref=e101]
          - generic [ref=e102]:
            - generic [ref=e103]:
              - paragraph [ref=e104]: 06 · Archives liées
              - list [ref=e105]:
                - listitem [ref=e106]:
                  - link "2041 La Canopée sahélienne" [ref=e107] [cursor=pointer]:
                    - /url: /exposition/canopee-sahelienne
                    - generic [ref=e108]: "2041"
                    - generic [ref=e109]: La Canopée sahélienne
                - listitem [ref=e113]:
                  - link "2022 Le cadre mondial de Kunming-Montréal" [ref=e114] [cursor=pointer]:
                    - /url: /exposition/cadre-kunming-montreal
                    - generic [ref=e115]: "2022"
                    - generic [ref=e116]: Le cadre mondial de Kunming-Montréal
                - listitem [ref=e120]:
                  - link "2043 Les oasis atmosphériques" [ref=e121] [cursor=pointer]:
                    - /url: /exposition/oasis-atmospheriques
                    - generic [ref=e122]: "2043"
                    - generic [ref=e123]: Les oasis atmosphériques
            - generic [ref=e127]:
              - paragraph [ref=e128]: 07 · Agir aujourd'hui
              - list [ref=e129]:
                - listitem [ref=e130]:
                  - generic [aria-hidden] [ref=e131]: →
                  - text: Soutenir une coopérative sahélienne.
                - listitem [ref=e132]:
                  - generic [aria-hidden] [ref=e133]: →
                  - text: S’informer sur la désertification.
                - listitem [ref=e134]:
                  - generic [aria-hidden] [ref=e135]: →
                  - text: Participer à un inventaire participatif de biodiversité dans votre quartier.
            - generic [ref=e136]:
              - paragraph [ref=e137]: 08 · Sources
              - list [ref=e138]:
                - listitem [ref=e139]:
                  - link "CNULCD — Great Green Wall Initiative (nouvel onglet)" [ref=e140] [cursor=pointer]:
                    - /url: https://www.unccd.int/our-work/ggwi
                    - text: CNULCD — Great Green Wall Initiative
                    - generic [ref=e145]: (nouvel onglet)
  - alert [ref=e146]
```

# Test source

```ts
  1  | import AxeBuilder from '@axe-core/playwright'
  2  | import { expect, test } from '@playwright/test'
  3  | 
  4  | const ROUTES = ['/musee', '/salles/gaia', '/salles/vita', '/exposition/grande-muraille-verte', '/flux', '/labo', '/terre', '/archives-humaines', '/capsule', '/passeport', '/final']
  5  | 
  6  | test.describe('axe : aucune violation critique ou sérieuse (WCAG 2.2 AA, règles axe)', () => {
  7  |   for (const route of ROUTES) {
  8  |     test(route, async ({ page }) => {
  9  |       await page.addInitScript(() => localStorage.setItem('chronos-2046:intro-seen', '1'))
  10 |       await page.emulateMedia({ reducedMotion: 'reduce' })
  11 |       await page.goto(route, { waitUntil: 'networkidle' })
  12 |       await page.waitForTimeout(500)
  13 |       const { violations } = await new AxeBuilder({ page })
  14 |         .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
  15 |         .analyze()
  16 |       const blocking = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  17 |       expect(
  18 |         blocking.map((v) => `${v.id} (${v.impact}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`),
> 19 |       ).toEqual([])
     |         ^ Error: expect(received).toEqual(expected) // deep equality
  20 |       // les violations modérées/mineures sont listées pour le suivi
  21 |       if (violations.length) console.log(route, violations.map((v) => `${v.id}:${v.impact}`).join(', '))
  22 |     })
  23 |   }
  24 | })
  25 | 
```