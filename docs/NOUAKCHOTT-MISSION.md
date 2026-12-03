# Mission « Construire Nouakchott 2046 »

Mission du Future Lab (`/labo#nouakchott`). Le visiteur répartit un budget virtuel de 100 points entre six investissements, valide son plan et lit les conséquences sur cinq dimensions, chacune expliquée en texte.

> **Fiction pédagogique.** Les coefficients, seuils et synergies sont des hypothèses simplifiées choisies pour rendre des arbitrages lisibles. Ils ne viennent d'aucune donnée scientifique, ne décrivent pas la ville réelle et ne sont pas une prévision. L'interface l'affiche : « Simulation pédagogique — pas une prévision ».

## Fichiers

| Rôle | Fichier |
|---|---|
| Moteur pur, déterministe et versionné (`NOUAKCHOTT_ENGINE_VERSION`) | `lib/nouakchott-engine.ts` |
| Interface | `components/lab/nouakchott-mission.tsx`, montée depuis `app/(musee)/labo/page.tsx` après `FutureLab` |
| Progression | `'nouakchott'` ajouté à la fin de `MISSION_IDS` (`lib/progress-core.ts`) ; entrée dans `MISSIONS` du passeport |
| Tests | `tests/nouakchott-engine.test.ts`, `tests/nouakchott-mission.test.tsx` (jsdom), `tests/progress.test.ts`, `tests/e2e/nouakchott-mission.spec.ts` |

Le moteur existant `lib/future-engine.ts` n'est pas modifié.

## Contrat du moteur

- `validatePlan(input)` : exactement six clés connues, entiers de 0 à 100, somme **exactement** 100. Refuse NaN, infinis, décimaux, valeurs négatives ou supérieures à 100, clés inconnues ou manquantes. Messages en français. Ne modifie jamais l'entrée ; renvoie une copie figée.
- `simulatePlan(input)` : valide d'abord ; un plan invalide ne produit aucun résultat. Il renvoie `engineVersion`, `plan`, cinq `dimensions` (valeur entière bornée entre 0 et 100, niveau, contributions, bonus de synergie, plafonnement et explication « Pourquoi ? »), `floodRisk`, `synergies` et deux ou trois `notes` de compromis.
- **Aucun score global** : aucun champ ne résume le plan en un seul nombre.
- Pas d'aléa, d'horloge, de réseau, de React ni de stockage.

## Investissements (leviers)

`solaire` Énergie solaire · `transports` Transports publics · `cotiere` Protection côtière · `eau` Gestion de l'eau · `recyclage` Recyclage · `numerique` Éducation numérique.

## Dimensions et calcul

`durabilite` Durabilité · `economie` Économie · `qualite` Qualité de vie · `inclusion` Inclusion sociale · `resilience` Résilience climatique.

```
valeur = clamp(0, 100, round(15 + Σ effectif(x_i) × coef[i][dimension] + synergies − dégâts d'inondation), puis plafonds)
```

**Rendements décroissants.** `effectif(x)` : les 25 premiers points comptent entièrement, les points 26 à 50 comptent pour moitié, et ceux au-delà de 50 pour un quart. Ainsi, `effectif(100) = 50` : tout miser sur un seul levier n'est jamais efficace.

**Coefficients** (points de dimension par point effectif) :

| Investissement | Durabilité | Économie | Qualité de vie | Inclusion | Résilience | Justification pédagogique |
|---|---|---|---|---|---|---|
| Énergie solaire | 1,0 | 0,6 | 0,3 | 0,2 | 0,3 | Ville très ensoleillée : forte durabilité, activité locale |
| Transports publics | 0,6 | 0,8 | 0,8 | 0,8 | 0,1 | Accès à l'emploi et aux services pour les quartiers éloignés |
| Protection côtière | 0,2 | **0,1** | 0,2 | 0,2 | **1,6** | Indispensable face à la mer, faible retour économique à court terme |
| Gestion de l'eau | 0,5 | 0,3 | 0,8 | 0,6 | 0,6 | Ville du désert : l'eau conditionne le quotidien |
| Recyclage | 0,9 | 0,4 | 0,5 | 0,3 | 0,2 | Moins de rejets, ville plus saine |
| Éducation numérique | 0,2 | 0,9 | 0,4 | 1,0 | 0,1 | Formation des jeunes, emplois futurs |

**Synergies** : le bonus dépend du plus petit des deux investissements, plafonné à 25 points.
- Solaire + eau (pompage, dessalement) : qualité de vie +0,4 et résilience +0,3 par point.
- Transports + éducation numérique (accès aux écoles et aux emplois) : inclusion +0,5 et économie +0,4 par point.

**Seuils** :
- Protection côtière inférieure à 15 : résilience plafonnée à 35, risque de submersion signalé en première note, et dégâts d'inondation (−8 en économie, −6 en qualité de vie).
- Protection côtière entre 15 et 24 : protection jugée partielle (texte uniquement) ; à partir de 25 : jugée suffisante.
- Gestion de l'eau inférieure à 10 : qualité de vie plafonnée à 50.
- Protection côtière d'au moins 50 : note « digue très coûteuse » (coût d'opportunité).

**Niveaux** (toujours écrits en toutes lettres, la couleur n'est qu'un appoint) : Critique < 25 ≤ Fragile < 45 ≤ Correct < 65 ≤ Solide.

## Compromis observés (vérifiés par les tests)

| Plan d'exemple | Durabilité | Économie | Qualité | Inclusion | Résilience |
|---|---|---|---|---|---|
| Tout pour la digue (côtière 100) | 25 | 20 | 25 | 25 | 95 |
| Plan équilibré (15/15/25/20/10/15) | 66 | 68 | 70 | 73 | 81 |
| Ville connectée (15/35/0/10/5/35) | 64 | 82 | 64 | 92 | 35 (plafonnée) |
| Oasis solaire (40/5/10/35/10/0) | 77 | 45 | 64 | 49 | 35 (plafonnée) |

- La digue seule maximise la résilience, mais l'économie et la qualité de vie restent au moins 30 points sous le plan équilibré.
- Sans protection côtière suffisante, aucun plan ne dépasse 35 en résilience.
- Sur toute la grille des répartitions par pas de 5 (53 130 plans), aucun plan n'atteint en même temps le maximum des cinq dimensions.
- À budget égal, associer le solaire et l'eau, ou les transports et l'éducation numérique, rapporte plus qu'un seul des deux.

## Interface et progression

- Six curseurs natifs (0 à 100, flèches du clavier), des boutons −1/+1 de 44 px et la valeur visible en texte. Chaque curseur va de 0 à 100 sans blocage ; le dépassement de budget est autorisé à l'écran pour que le message « Budget dépassé » soit visible.
- Le budget restant est annoncé par une seule région `aria-live="polite"`. Sur mobile, un rappel collant du total reste visible pendant le réglage.
- Un message d'invalidité persistant tant que la somme diffère de 100. « Valider mon plan » reste focusable (`aria-disabled`) ; un clic sur un plan invalide affiche l'erreur et ne valide rien.
- Après validation : liste éditoriale (dimension, valeur et niveau en texte, barre, « Pourquoi ? »), notes de compromis, focus déplacé sur le titre des résultats. Le défilement doux est désactivé si l'utilisateur demande moins de mouvement.
- La mission `nouakchott` n'est accomplie que par la validation d'un plan valide (`progressActions.completeMission('nouakchott')`).
- **Mode démonstration (CHR-17)** : si la démonstration est active (`useDemoMode().restoredCount > 0`, même critère que le passeport), le plan est calculé et affiché, mais la progression réelle n'est pas écrite. Un message le précise. Cette règle est plus stricte que le Future Lab principal, qui ne consulte pas le mode démonstration.
- Les anciens états stockés sans `nouakchott` se chargent normalement ; les identifiants inconnus restent filtrés. Les compteurs de missions (passeport, épilogue) dérivent de `MISSION_IDS.length` : il y a désormais 7 missions.

## Limites

Le modèle ignore le climat réel, la démographie, les coûts, la gouvernance, le temps (pas de trajectoire 2026→2046), l'entretien des ouvrages et les imprévus. Les coefficients sont choisis pour que les compromis soient visibles et discutables, pas pour être exacts. Toute modification d'un coefficient, d'un seuil ou d'un texte doit incrémenter `NOUAKCHOTT_ENGINE_VERSION` et mettre à jour ce document.
