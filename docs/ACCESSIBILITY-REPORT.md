# Rapport d'accessibilité — CHRONOS 2046

_2026-12-03. Objectif : WCAG 2.2 niveau AA (objectif, pas une certification). Complète docs/12-ACCESSIBILITY.md (exigences) et docs/UI-UX-AUDIT.md (corrections d'interface)._

## 1. Contrastes (calculés par la formule WCAG sur les valeurs du thème)

| Paire | Rapport | Seuil | Résultat |
|---|---|---|---|
| Texte `ink` #F4F5F7 sur fond `void` #080D16 | 17,83:1 | 4,5:1 | conforme |
| Texte du hall `ink` à 85 % sur `void` | 12,87:1 | 4,5:1 | conforme |
| Texte secondaire `mist` #94A3B8 sur `void` / sur `deep` #101B2B | 7,59:1 / 6,75:1 | 4,5:1 | conforme |
| Bouton principal : texte `void` sur `gold` #E9C77B (survol : sur `ink`) | 11,97:1 (17,83:1) | 4,5:1 | conforme |
| `gold`, `cyan`, `hope`, `anomaly` sur `void` | 11,97 / 12,83 / 9,41 / 7,03:1 | 4,5:1 | conforme |
| `anomaly` sur `deep` (erreurs dans les panneaux) | 6,26:1 | 4,5:1 | conforme |
| Couleur de salle la plus faible : HUMANIA #C8734A sur `deep` (plaque du défi) | 4,95:1 | 4,5:1 | conforme, marge faible |
| Contour du bouton secondaire (`ink` à 45 %) sur `void` / `deep` | 4,21:1 / 3,75:1 | 3:1 (1.4.11) | conforme (28 % auparavant : 2,33:1, corrigé) |
| Focus clavier : contour cyan 2 px, décalage 3 px | 12,83:1 | 3:1 | conforme |

Les couleurs ne portent jamais seules l'information : étiquettes « Fait historique » / « Scénario fictif » avec symboles ◆ / ◇, trait plein / pointillé, niveaux du Lab et de la mission Nouakchott écrits en texte, futurs de Nouakchott étiquetés « Futur préoccupant — fiction » / « Futur résilient — fiction » avec ▼ / ▲.

## 2. Lisibilité

- Étiquettes : 12 px minimum (10–11 px auparavant), interlettrage 0,12–0,16 em ; corps de texte 16–18 px.
- Aucun débordement horizontal de 320 à 1440 px sur 17 routes (68 captures, `artifacts/visual-review/redesign-after/report.json`).
- Chevauchement du titre « GAÏA » corrigé (interligne adapté aux diacritiques).

## 3. Clavier, sémantique, mouvement

- Lien d'évitement « Aller au contenu », landmarks (`header`, `nav` nommées « Accès rapide » et « Menu principal », un seul `main`), `aria-current="page"` dans la navigation.
- Introduction : « Passer l'introduction » reste le premier arrêt clavier ; pause, version texte, puis « Entrer directement ».
- Menu « Explorer » : composant `Dialog` commun (piège et restitution du focus, Échap, `aria-modal`, arrière-plan inerte).
- Boutons : 44 px minimum, états focus / survol / actif / désactivé (`aria-disabled`) partagés (`.btn`).
- Formulaires : libellés visibles associés ; libellés du formulaire de scénario en français (les clés d'API s'affichaient).
- Mouvement réduit : `prefers-reduced-motion` neutralise animations et transitions ; séquences JS pilotées par `useReducedMotion`.
- Annonces : régions `aria-live="polite"` pour les résultats (défis, budget du Lab, mission Nouakchott).

## 4. Tests automatisés

Voir § 6 pour les résultats réels de cette session. Couverture axe (WCAG 2.2 AA, règles axe-core) : 15 routes dans `tests/e2e/a11y.spec.ts` (ajout de `/administration/chronos`, `/nouakchott-2046`, `/catalogue`), plus les états interactifs dans les spécifications du défi, de la capsule, de la Terre, de l'introduction, du catalogue, de Nouakchott 2046 et de la mission du Lab.

## 5. Non vérifié

- Aucun lecteur d'écran réel (NVDA, VoiceOver, TalkBack) ; aucun appareil physique ; WebKit non exécutable sur cette machine (bibliothèques système manquantes, voir docs/STATUS.md).
- Zoom natif du navigateur à 200 % non testé manuellement (le test automatisé d'agrandissement du texte est une approximation).
- Axe ne détecte qu'une partie des problèmes WCAG : ces résultats ne valent pas audit de conformité.

## 6. Résultats de la session

- `pnpm typecheck` : réussi, 0 erreur.
- `pnpm lint` : réussi, 0 erreur et 0 avertissement.
- `pnpm test` : **360/360** tests réussis (18 fichiers).
- `pnpm build` : réussi, **43/43** pages générées.
- `pnpm test:e2e` : **441 réussis, 19 ignorés conditionnellement, 0 échec**, Chromium desktop + Pixel 7, build de production local. Les tests ignorés sont les captures conditionnelles, les doublons clavier mobile et les contrôles G5 réservés au profil desktop.
- Axe : aucune violation critique ou sérieuse sur les 15 routes de la matrice et les états interactifs couverts.
- Revue responsive : **68/68** rendus après correction sans débordement horizontal, sur 17 routes à 320, 390, 768 et 1440 px. Les seules erreurs console sont les réponses 404 attendues de `/inexistante`.
- Introduction : durée réelle mesurée pendant la suite finale, **13 677 ms** sur desktop et **13 410 ms** sur mobile, sous le plafond de 15 s.

Ces résultats sont des contrôles automatisés en laboratoire local. Ils ne remplacent pas les vérifications manuelles listées au § 5.
