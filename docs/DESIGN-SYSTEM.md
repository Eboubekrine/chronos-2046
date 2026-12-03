# Système de design CHRONOS 2046 (implémentation)

_Mis à jour le 2026-12-03. Complète docs/04-DESIGN-SYSTEM.md (direction artistique approuvée) : ce document décrit ce qui est réellement dans le code._

Direction : musée contemporain, éditorial haut de gamme, futurisme minimal, récit cinématographique. La sobriété vient de **l'usage** des couleurs, pas d'une nouvelle palette : les teintes approuvées (docs/04) sont conservées, car elles portent l'identité du musée et le parcours fragments dorés → portail cyan → musée vert.

## 1. Jetons (`app/globals.css`, bloc `@theme`)

| Jeton | Valeur | Usage |
|---|---|---|
| `void` | #080D16 | fond |
| `deep` | #101B2B | surfaces (panneaux, défis) |
| `ink` | #F4F5F7 | texte principal |
| `mist` | #94A3B8 | texte secondaire, étiquettes (7,4:1 sur `void`) |
| `gold` | #E9C77B | mémoire ; **action principale** |
| `cyan` | #54E6E7 | temps ; focus clavier, liens d'état ; jamais en aplat décoratif |
| `hope` | #50C99A | avenir ; réussite, fiction prospective |
| `anomaly` | #F87171 | anomalie ; erreurs, risques, action destructive au survol |
| Salles | GAÏA #86C26B, ENERGIA #F2A541, VITA #2EC4B6, NEXUS #6EA8FE, HUMANIA #C8734A, AQUA #3FA7D6 | identité de salle, toujours accompagnée du nom |

Règles : une couleur sémantique a un seul sens ; les étiquettes de section sont neutres (`mist`), pas une couleur par section ; aucune information par la couleur seule (texte, symbole ◆/◇, trait plein/pointillé).

## 2. Typographie

| Rôle | Police | Règle |
|---|---|---|
| Titres | Space Grotesk (`font-display`) | gras, interlettrage serré ; interligne ≥ 0,92 sur les très grands titres (diacritiques : GAÏA) |
| Texte | Inter (`font-sans`) | ≥ 16 px pour le corps ; 14 px pour les compléments |
| Étiquettes | Inter semi-gras, capitales | **12 px minimum**, interlettrage 0,12–0,16 em (classe `.label`) |
| Dates, codes, chiffres | IBM Plex Mono 400 (`font-mono`), `tabular-nums` | une graisse, non préchargée |

Supprimé : étiquettes mono de 10–11 px à 0,25–0,4 em (aspect « HUD de science-fiction », lisibilité faible), 214 occurrences converties.

## 3. Composants partagés (`@layer components`)

| Classe | Rôle | États |
|---|---|---|
| `.btn` | base : 44 px de haut minimum, 15 px semi-gras, casse de phrase | `:active` (décalage 1 px), `:disabled` / `aria-disabled="true"` (opacité 0,45, curseur interdit), focus visible global (contour cyan 2 px) |
| `.btn-primary` | une action principale par vue : aplat or, texte `void` | survol : aplat `ink` |
| `.btn-secondary` | actions secondaires : contour clair | survol : contour plein et léger fond |
| `.label` | étiquette de section | — |

Variantes autorisées : destructive = `btn btn-secondary text-mist hover:text-anomaly` ; démonstration = contour or. Le bouton « Valider » du Memory Challenge garde la couleur de sa salle (identité) sur la forme `.btn`.

Les libellés d’action sont explicites et n’ajoutent pas de flèche décorative. Les flèches restent réservées aux relations temporelles et aux commandes qui expriment réellement une direction (globe, précédent/suivant).

Composants React existants : `StatusBadge`, `ImageNote`, `Eyebrow`, `Portal`, `Motif` (`components/chronos/primitives.tsx`), `Dialog` (`components/chronos/dialog.tsx`).

## 4. Navigation

- En-tête fixe : marque → hall ; **accès rapides** (≥ 1280 px) Hall, Flux temporel, Future Lab, Nouakchott 2046, Terre 2046, avec `aria-current` ; progression → passeport ; menu « Explorer » (14 entrées, dialogue modal accessible).
- Hall : phrase d'intention, action principale « Commencer / Continuer la visite » (prochaine archive non restaurée), visite guidée, « Comment visiter » en trois étapes, autres espaces.
- Introduction : « Entrer directement » disponible dès la première seconde ; passer, pause et version texte conservés.

## 5. Effets et mouvement

- Conservés : lumière du musée vivant (hall, portes, séquence de restauration), portail, introduction : ils portent le récit.
- Retirés : halos néon (drop-shadow / box-shadow) des défis réussis, de la frise, des tampons et des fragments ; dégradé décoratif de la barre de progression (teinte du palier) ; texte HUD décoratif (fausses coordonnées, « FLUX INSTABLE »).
- `prefers-reduced-motion` : toutes les animations ramenées à ~0 ms (`globals.css`) et `useReducedMotion` (`lib/motion.ts`) pour les séquences pilotées en JS.

## 6. Images

Voir docs/PERF.md § 9 : masters WebP, `next/image` avec `sizes`, placeholder flou, priorité réservée aux héros au-dessus de la ligne de flottaison, mention visible « Illustration générée / artistique ».
