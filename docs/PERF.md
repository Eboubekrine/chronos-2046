# PERF : performance des images (T15)

Toutes les valeurs ci-dessous ont été mesurées le 2026-12-02 dans ce dépôt (octets réels des fichiers, `curl` sur l'optimiseur Next, LCP de laboratoire via `scripts/measure-lcp.mjs`). Aucune valeur n'est estimée. Ce qui n'a pas été mesuré est indiqué « non mesuré ».

## 1. État initial (avant T15)

10 PNG dans `public/images/`, `images.unoptimized: true` : le navigateur reçoit le PNG brut, sans redimensionnement ni format moderne.

| Fichier | Dimensions | Octets (PNG) |
|---|---|---|
| earth-2046.png (héros du portail) | 1376x768 | 1 837 215 |
| room-aqua.png (héros) | 1408x768 | 2 097 700 |
| room-energia.png (héros) | 1408x768 | 1 920 885 |
| room-gaia.png (héros) | 1408x768 | 1 876 537 |
| room-humania.png (héros) | 1408x768 | 1 713 629 |
| room-nexus.png (héros) | 1408x768 | 1 872 568 |
| room-vita.png (héros) | 1408x768 | 1 638 840 |
| portrait-scientist.png | 1408x768 | 1 673 405 |
| portrait-students.png | 1408x768 | 1 808 706 |
| portrait-teacher.png | 1408x768 | 1 839 909 |

- Total des 10 images : **18 279 394 octets** (17,43 Mio).
- Total des 7 héros (6 salles + Terre 2046, utilisés avec `priority`) : **12 957 374 octets** (12,36 Mio).
- Les salles servent aussi de héros à `/exposition/[id]` (même fichier `room.image`).

## 2. Fichiers produits (`scripts/optimize-images.mjs`)

`node scripts/optimize-images.mjs` lit chaque PNG et écrit, à côté, WebP (qualité 75, effort 6) et AVIF (qualité 50, effort 6), largeur native, 960 px et 640 px (jamais d'agrandissement, ratio d'aspect conservé) : `nom.webp`, `nom.avif`, `nom-960.webp`, `nom-960.avif`, `nom-640.webp`, `nom-640.avif`. 60 fichiers, tous commités. `sharp` n'est pas ajouté à `package.json` : il est déjà présent de façon transitive (dépendance de Next) et le script le résout dans `node_modules/.pnpm`, sinon `npx --yes -p sharp node scripts/optimize-images.mjs`.

Poids réels, largeur native (octets) :

| Image | PNG | WebP | AVIF |
|---|---|---|---|
| earth-2046 | 1 837 215 | 110 388 | 76 734 |
| room-aqua | 2 097 700 | 160 856 | 95 083 |
| room-energia | 1 920 885 | 120 800 | 74 064 |
| room-gaia | 1 876 537 | 99 542 | 67 509 |
| room-humania | 1 713 629 | 79 268 | 49 530 |
| room-nexus | 1 872 568 | 128 066 | 73 264 |
| room-vita | 1 638 840 | 48 400 | 35 542 |
| portrait-scientist | 1 673 405 | 63 174 | 42 900 |
| portrait-students | 1 808 706 | 104 742 | 62 508 |
| portrait-teacher | 1 839 909 | 117 776 | 70 888 |

- 7 héros : PNG 12 957 374 -> WebP 747 320 (**divisé par 17,3**) -> AVIF 471 726 (**divisé par 27,5**).
- 10 images : PNG 18 279 394 -> WebP 922 624 (x19,8) -> AVIF 571 288 (x32,0).

Dégradation visuelle : PSNR contre le PNG mesuré sur 3 images (WebP / AVIF) : room-aqua 33,7 / 31,9 dB, portrait-teacher 34,4 / 33,5 dB, earth-2046 34,7 / 33,8 dB. Comparaison visuelle 1:1 d'un détail de room-aqua (PNG contre AVIF) : aucune différence évidente. Il s'agit de visuels générés avec beaucoup de textures fines ; la compression reste avec perte, pas de comparaison sur un panel de relecteurs. Les PNG sources sont conservés (encore référencés par `lib/museum-data.ts` et `intro-experience.tsx`).

## 3. Configuration `next.config.mjs` (section `images` uniquement)

```js
images: {
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [360, 414, 640, 768, 1024, 1280, 1440],
  minimumCacheTTL: 60 * 60 * 24 * 30,
}
```

Décision : `unoptimized: true` retiré. Le projet n'utilise pas `output: 'export'` et le déploiement visé est Vercel (docs/14-DEPLOYMENT.md), qui exécute l'optimiseur d'images ; `next start` aussi. Avantages : aucune modification de chemin (`/images/*.png` dans `museum-data.ts` inchangé), srcset responsive par appareil, AVIF/WebP selon l'en-tête `Accept`. Limites : (a) le premier visiteur de chaque (image, largeur) paie l'encodage côté serveur (la première exécution de la mesure ci-dessous, 1 980 ms contre 1 564 ms, en porte probablement la trace ; cause non isolée) ; (b) Vercel facture ou plafonne les transformations d'images selon le forfait : à vérifier avant production (non vérifié ici) ; (c) à 75 de qualité par défaut, l'AVIF de l'optimiseur pèse un peu plus que les fichiers statiques à 50. Repli si un export statique ou un hébergement sans optimiseur s'impose : remettre `unoptimized: true` et remplacer les `src` par les `.webp` (ou une balise `<picture>` avec `.avif` et variantes `-640`/`-960`). Ce repli n'a pas été mesuré.

`deviceSizes` : dernière largeur 1440 (au-delà de 1408 px natifs, l'optimiseur n'agrandit pas). Le lot des `imageSizes` par défaut reste inchangé. Vérifié : `/_next/image?...&w=828` renvoie 400 (largeur non listée), `&w=1280`/`&w=1440` renvoie 200 `image/avif`.

Build : `pnpm build` vert, 37/37 pages statiques générées.

## 4. Mesures après T15 (optimiseur Next, qualité 75)

Octets réels reçus via `curl -H 'Accept: image/avif,...'` sur `/_next/image?url=/images/<nom>.png&w=<largeur>&q=75` (serveur `next start` local) :

| Héros | PNG d'origine | 1280 px AVIF | 1280 px WebP | 640 px AVIF | 640 px WebP |
|---|---|---|---|---|---|
| earth-2046 | 1 837 215 | 59 978 | 101 826 | 16 114 | 29 188 |
| room-aqua | 2 097 700 | 72 107 | 142 150 | 23 248 | 44 818 |
| room-energia | 1 920 885 | 58 862 | 106 200 | 18 745 | 34 600 |
| room-gaia | 1 876 537 | 52 459 | 90 050 | 16 395 | 29 570 |
| room-humania | 1 713 629 | 40 404 | 71 714 | 14 739 | 28 134 |
| room-nexus | 1 872 568 | 58 422 | 111 250 | 19 679 | 36 440 |
| room-vita | 1 638 840 | 28 987 | 44 810 | 11 025 | 17 576 |
| **Total 7 héros** | **12 957 374** | **371 219** (x34,9) | **668 000** (x19,4) | **119 945** (x108) | **220 326** (x58,8) |

## 5. LCP de laboratoire (mobile émulé)

Script : `node scripts/measure-lcp.mjs http://localhost:3100 /salles/gaia /salles/aqua /exposition/grande-muraille-verte --runs=5`, sur `pnpm build && pnpm start -p 3100`.

Environnement (laboratoire, pas de terrain) : Chromium 159.0.8154.6 (Playwright 1.65.2) sous Linux, machine locale du développeur, profil d'appareil Pixel 7 (viewport 412 px, DPR 2,625), CPU ralenti x4 (CDP), réseau émulé via CDP : 1,6 Mbit/s descendant, 750 kbit/s montant, latence 150 ms (valeurs du profil « Slow 4G » de Lighthouse), contexte neuf (cache vide) à chaque exécution, 5 exécutions par route, médiane retenue, LCP lu via `PerformanceObserver`. Serveur local, donc sans latence CDN ni TLS : les valeurs absolues ne se transposent pas à la production.

| Route | LCP avant (médiane) | LCP après (médiane) | Octets d'images transférés avant / après (médiane) | Élément LCP |
|---|---|---|---|---|
| /salles/gaia | 10 768 ms (10 764 à 10 776) | 1 572 ms (1 564 à 1 980) | 1 877 275 / 53 074 | `<img>` héros |
| /salles/aqua | 11 824 ms (11 808 à 11 832) | 1 996 ms (1 992 à 2 156) | 2 098 438 / 72 722 | `<img>` héros |
| /exposition/grande-muraille-verte | 10 844 ms (10 840 à 10 852) | 1 588 ms (1 580 à 1 728) | 1 877 275 / 53 074 | `<img>` héros (room-gaia) |

« Avant » : build avec `unoptimized: true` (PNG brut, 1,8 à 2,1 Mo). « Après » : build avec la configuration du § 3 (image servie `w=1280`, AVIF). Le critère LCP <= 2,5 s est donc atteint sur ces trois routes dans cet environnement émulé. La dispersion « avant » est faible parce que le débit émulé borne le transfert.

Non mesuré : LCP du portail `/` (l'image `earth-2046` n'apparaît qu'après les scènes d'animation, ce n'est pas un LCP au chargement), Lighthouse complet, desktop, terrain (RUM), les pages autres que celles ci-dessus, les temps d'encodage côté serveur à froid, le comportement sur Vercel.

## 6. Ajustements demandés aux autres modules (non réalisés ici)

Usages de `<Image>` (propriété d'autres agents) :

- `components/rooms/room-view.tsx:27-33` : héros de `/salles/[slug]`. `priority` correct (un seul par route). Ajouter `sizes="100vw"` explicite (le défaut de `fill` est déjà `100vw` ; explicite pour lisibilité). `alt=""` correct (image décorative, le titre est dans le h1).
- `components/exhibition/exhibition-view.tsx:38-44` : héros de `/exposition/[id]`. Même remarque : `priority` unique et correct, ajouter `sizes="100vw"`, `alt=""` correct.
- `components/intro/intro-experience.tsx:158-164` : image `earth-2046` dans la scène `future`. `priority` inefficace car l'image n'est montée qu'après les scènes précédentes (pas de préchargement au rendu serveur) : retirer `priority` et précharger l'image pendant l'animation (par exemple `<link rel="preload" as="image" imageSrcSet=... imageSizes="100vw">` ou `new Image()` dès le montage), ajouter `sizes="100vw"`. L'`alt` existant est descriptif, à conserver.
- `components/humans/human-archives.tsx:36` : portraits en `fill`, `sizes="(min-width: 768px) 50vw, 100vw"` déjà présent, pas de `priority` (lazy). Rien à changer ; `alt` fourni par `imageAlt` dans la donnée.

Références de chemin dans `lib/museum-data.ts` (propriété de T03) : **aucun changement requis** avec l'optimiseur actif (les chemins `/images/*.png` restent valides). Si le repli statique du § 3 est retenu, remplacer `.png` par `.webp` aux lignes 50, 73, 96, 119, 142, 165 (salles), 701, 714, 727 (portraits), et `/images/earth-2046.png` par `.webp` dans `intro-experience.tsx:159`. Les PNG ne pourront être supprimés qu'après ce changement.

Route avec plusieurs `priority` : aucune (une seule image `priority` par route dans le dépôt actuel).
