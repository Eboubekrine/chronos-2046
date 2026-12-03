# Audit UI/UX et corrections — CHRONOS 2046

_2026-12-03. Périmètre : toutes les routes de l'application (musée, salles, expositions, flux, Future Lab, Nouakchott 2046, Terre 2046, archives humaines, capsule, passeport, épilogue, catalogue, bâtisseurs, administration, erreurs). Point de départ : commit `4b3003c`. Corrections : commits `47e9461` à `db0e33a`, puis passe finale Phase 1 (voir § 4)._

Méthode : captures pleine page à 1440, 768, 390 et 320 px (`scripts/capture-review.mjs`), avant (`artifacts/visual-review/redesign-before/`, 68 captures) et après (`artifacts/visual-review/redesign-after/`, 68 captures), inspection visuelle, relevé des classes dans le code (comptages ci-dessous obtenus par `grep`), mesure du débordement horizontal et des erreurs console sur chaque route et chaque largeur.

## 1. Constat de départ

L'interface était déjà cohérente (fond sombre, palette approuvée, mise en page éditoriale, 0 débordement horizontal à 320 px). Les problèmes relevés sont précis, pas un manque d'identité :

| # | Problème | Gravité | Preuve |
|---|---|---|---|
| A1 | Étiquettes en capitales mono de **10–11 px** avec interlettrage **0,25 à 0,4 em**, répétées des dizaines de fois par page : lisibilité faible, aspect « HUD de science-fiction » typique des interfaces générées | Haute | 117 `text-[10/11px]`, 75 `tracking-[0.2–0.4em]`, 193 étiquettes `font-mono uppercase` |
| A2 | **Chevauchement** : le tréma de « GAÏA » (titre `leading-[0.8]`) recouvrait la plaque du domaine | Haute (défaut visible) | capture `desktop_salles_gaia.png` avant |
| A3 | Hall : aucune phrase n'expliquait le but du musée ni la première action ; texte décoratif (fausses coordonnées, « T-ACTUEL 2026 · CIBLE 2046 », « FLUX INSTABLE ») | Haute | `museum-hall.tsx` |
| A4 | Navigation cachée derrière un unique bouton « Explorer », y compris sur grand écran | Moyenne | `museum-shell.tsx` |
| A5 | Introduction : impossible d'entrer directement dans le musée ; « Passer » menait à la dernière scène, puis un second clic | Moyenne | parcours `/` |
| A6 | **Au moins six styles de boutons** : aplats cyan, vert, blanc ou or en capitales espacées, contours cyan, contours gris ; l'action principale changeait de couleur d'une page à l'autre | Haute | 27 boutons recensés |
| A7 | Étiquettes de section de l'exposition en arc-en-ciel (rouge, or, cyan, vert) sans signification | Moyenne | `exhibition-view.tsx` |
| A8 | Halos néon (`drop-shadow`, `box-shadow` colorés) sur défis réussis, frise, tampons, fragments ; barre de progression en dégradé or→cyan→vert | Moyenne | 7 occurrences |
| A9 | Plaque de défi en aplat saturé de la couleur de salle + carte imbriquée | Faible | `memory-challenge.tsx` |
| A10 | Formulaire de scénario communautaire : libellés **en anglais** (`energy`, `water`, `health`…) = clés d'API affichées | Haute (utilisabilité) | `community-museum.tsx` |
| A11 | Couleur **`coral` inexistante** dans le thème : l'alerte « agora silencieuse », le contrôle de signalement, les alertes de modération et l'étiquette d'administration s'affichaient sans leur couleur | Moyenne (bogue) | `grep coral` |
| A12 | États vides de la communauté hétérogènes (l'un sur fond gris de grille) ; icônes décoratives incohérentes | Faible | capture `/batisseurs` |
| A13 | Images : sources PNG de 1,6 à 2,1 Mo ; 48 variantes pré-générées jamais utilisées ; images optimisées servies avec `max-age=0` ; pas de placeholder | Haute (performance) | docs/PERF.md § 9 |
| A14 | Métadonnée `generator: v0.app` dans chaque page : signale publiquement un site généré | Faible | `app/layout.tsx` |
| A15 | Page Nouakchott 2046 (nouvelle) : 17 px de débordement à 320 px | Haute (détecté par test) | `tests/e2e/nouakchott.spec.ts` |
| A16 | Flèches décoratives répétées dans les boutons et liens, alors que leurs libellés sont déjà explicites | Faible | hall, salles, frise, Terre, communauté, visite guidée |

Non retenu : changer les teintes approuvées (identité du musée, docs/04, 32 couleurs codées en dur et tests de contraste). La sobriété est obtenue par l'usage (§ 2).

## 2. Corrections

| # | Correction | Commit |
|---|---|---|
| A1 | Étiquettes ≥ 12 px, interlettrage 0,12–0,16 em ; étiquettes en Inter semi-gras ; mono réservée aux dates, codes et chiffres | `47e9461`, `96449b9`, `25360c5` |
| A2 | Titre de salle `leading-[0.92]`, marge haute, 12 rem max ; coordonnées décoratives retirées de la plaque | `96449b9` |
| A3 | Hall : phrase d'intention, « Commencer / Continuer la visite » (prochaine archive non restaurée), visite guidée en action secondaire, état du musée en langage clair, « Comment visiter » en 3 étapes, 6 autres espaces dont Nouakchott 2046 et Catalogue | `96449b9` |
| A4 | Accès rapides dans l'en-tête (≥ 1280 px) avec `aria-current` ; menu complet conservé (14 entrées) | `96449b9` |
| A5 | « Entrer directement » visible dès la première seconde, placé après Passer / Pause / Version texte (Passer reste le premier arrêt clavier, CHR-01) ; ne valide pas la mission « intro » | `e5ebee3`, `e2ca421` |
| A6 | Composants `.btn`, `.btn-primary` (or), `.btn-secondary` (contour) avec états hover / active / disabled / focus ; appliqués à ~35 actions | `96449b9`, `e5ebee3`, `b0655de`, `db0e33a` |
| A7 | Étiquettes de section neutres | `b558c72` |
| A8 | Halos décoratifs retirés ; barre de progression de la teinte du palier. Les lumières du musée vivant (hall, portes, restauration) sont conservées : elles portent le récit | `b558c72`, `96449b9` |
| A9 | Plaque de défi en filet + texte de la couleur de salle ; « Valider » au format `.btn` | `b558c72` |
| A10 | Libellés français identiques au Future Lab ; noms de champ (contrat d'API) inchangés | `b0655de` |
| A11 | `coral` remplacé par `gold` (avertissement) et `anomaly` (erreur, destructif) | `b0655de` |
| A12 | États vides uniformes ; icônes décoratives retirées ; titres en gras comme le reste du musée | `b0655de` |
| A13 | Masters WebP 25–245 Ko (public/images : 20 Mo → 1,5 Mo), placeholders flous, `Cache-Control` 30 jours sur `/images/*`, variantes inutilisées supprimées | `c0316f0` |
| A14 | Métadonnée supprimée | `c0316f0` |
| A15 | Colonne `minmax(0,1fr)` et titre de 48 px sous 360 px | `e2ca421` |
| A16 | Flèches d’ornement retirées des actions et liens ; les flèches fonctionnelles restent réservées à la chronologie, au globe et aux commandes précédent/suivant | passe finale Phase 1 |

## 3. Parcours vérifiés après correction

- 17 routes × 4 largeurs (320, 390, 768, 1440 px) : **0 débordement horizontal**, **0 erreur console** hors de la route 404 volontaire (`artifacts/visual-review/redesign-after/report.json`).
- Navigation : en-tête, menu, hall → salle → exposition → défi → passeport ; introduction → entrée directe ; retour au musée.
- Les résultats des tests automatisés sont dans docs/ACCESSIBILITY-REPORT.md et docs/STATUS.md.

## 4. Problèmes restants (non corrigés)

- Pages longues sur mobile (Terre 2046, Future Lab avec deux missions) : lisibles mais longues ; une navigation interne par ancres serait utile.
- Le Future Lab principal enregistre sa mission même en mode démonstration, alors que la nouvelle mission Nouakchott ne le fait pas (plus stricte, conforme à CHR-17). Écart préexistant, signalé, non modifié.
- Contenu de la page Administration (console de modération) non vérifiable visuellement au-delà de l'état « Firebase non configuré » sans identifiants de production.
- Les captures PNG sont ignorées par git (`.gitignore`) : elles restent sur le disque local, pas dans l'historique.
- Aucune vérification avec un lecteur d'écran réel, ni sur appareil physique, ni dans WebKit (voir docs/ACCESSIBILITY-REPORT.md).
