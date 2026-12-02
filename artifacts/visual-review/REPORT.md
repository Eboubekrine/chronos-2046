# Revue visuelle finale — CHRONOS 2046

Date : 2 décembre 2026  
Périmètre : build de production local, Chromium, desktop 1440 px et mobile 390 px.

## Preuves disponibles

- 34 captures de pages majeures : 17 routes en desktop et mobile.
- 10 captures du Musée vivant : progression 0 %, 25 %, 50 %, 75 % et 100 % dans les deux formats.
- 4 captures du Future Lab : avant et après simulation dans les deux formats.
- 18 captures du Memory Challenge : état initial, réponse incorrecte et restauration réussie pour les trois familles d'interface représentatives, dans les deux formats.
- Total : **66 captures** dans les dossiers `desktop/` et `mobile/`.

## Verdict créatif

L'application possède une identité professionnelle, cinématographique et cohérente. Le noir bleuté, la typographie éditoriale, les accents propres aux salles et les motifs scientifiques forment un langage de musée numérique reconnaissable. La revue ne révèle ni glassmorphism excessif, ni gradients décoratifs sans fonction, ni prolifération de cartes génériques.

Les environnements des six salles sont bien différenciés par leur image, leur couleur, leur motif et leur rythme éditorial. Les faits historiques, scénarios fictifs et témoignages fictifs sont visuellement séparés. Les illustrations générées sont étiquetées.

## Expériences les plus fortes

1. **Living Museum / Hall** — meilleure composition d'ensemble ; le portail, les six portes et les cinq paliers de restauration racontent réellement la progression.
2. **Salles et expositions** — très bonne monumentalité des héros, hiérarchie claire et environnements distincts ; AQUA, GAÏA et VITA sont particulièrement convaincantes.
3. **Temporal Portal** — mise en scène forte, contrôles accessibles visibles et rythme cohérent avec l'identité du musée.
4. **Memory Challenge** — les interfaces ne ressemblent pas à un quiz générique ; les états incorrect et réussi restent lisibles et pédagogiques.

## Pages plus faibles ou denses

- **Terre 2046 mobile** : la liste accessible complète rend la page très longue. Elle reste utilisable, mais une divulgation progressive par continent serait une amélioration P1 à étudier sans masquer l'alternative au globe.
- **Future Lab mobile** : la simulation et les six explications produisent un parcours vertical long. Les indicateurs ont été simplifiés en une liste éditoriale à séparateurs, ce qui réduit l'effet « tableau de bord à cartes » ; une synthèse repliable après simulation pourrait encore améliorer le rythme.
- **Passeport** : distinctif et informatif, mais dense lorsque beaucoup d'archives sont restaurées. La hiérarchie pourrait être encore resserrée en P1.
- **Capsule** : volontairement sobre et claire, donc moins spectaculaire que les signatures. Ce contraste est acceptable pour une action intime et locale.

## Revue page par page

| Page | Évaluation |
|---|---|
| Introduction | Portail temporel mémorable ; actions et échappatoire textuelle bien visibles. |
| Hall / Musée vivant | Signature la plus aboutie ; progression visuelle clairement perceptible à chaque palier. |
| GAÏA | Organique, ample et immédiatement identifiable. |
| ENERGIA | Accent chaud et structure industrielle distincte. |
| VITA | Univers clinique sans devenir froid ou générique. |
| NEXUS | Lecture technologique cohérente, contrastée et spécifique. |
| HUMANIA | Traitement plus humain et éditorial, bien différencié. |
| AQUA | Reflets, lignes d'eau et photographie composent un environnement singulier. |
| Exposition | Grand numéro désormais contrasté ; séparation fait/scénario/témoignage explicite. |
| Timeline | Bonne lecture chronologique et filtres clairs ; longueur assumée. |
| Future Lab | Identité propre, globe efficace, compromis lisibles ; encore long sur mobile. |
| Terre 2046 | Très forte en desktop ; alternative accessible exhaustive mais dense sur mobile. |
| Archives humaines | Claire et sensible ; répétition de cartes modérée mais acceptable. |
| Capsule | Formulaire honnête et lisible ; mise en scène plus utilitaire. |
| Passeport | Riche et cohérent ; densité à surveiller en fin de visite. |
| Épilogue | Conclusion forte, adaptée à l'état de progression. |
| 404 | Entièrement intégrée à l'univers, avec sorties utiles. |

## Changements issus de la revue

- Les six résultats du Future Lab utilisent désormais une composition éditoriale à séparateurs plutôt que six conteneurs de type carte.
- Les preuves du Memory Challenge masquent l'en-tête fixe pendant les gros plans afin de documenter sans recouvrement les états initial et incorrect.
- Les captures ont été régénérées sur le build final après ces ajustements.

## Nature des vérifications

- **Automatisé** : dimensions desktop/mobile, absence de débordement horizontal dans les parcours testés, axe, navigation clavier, mouvement réduit, états applicatifs et captures reproductibles.
- **Inspection visuelle** : lecture des 66 captures, comparaison des cinq paliers, des états avant/après et des états du challenge.
- **Non réalisé manuellement** : lecteur d'écran réel, zoom natif du navigateur à 200 %, appareils physiques, Firefox et WebKit. Le test automatisé d'agrandissement du texte à 200 % ne remplace pas ces contrôles.

## Recommandations P1

1. Tester avec une personne utilisant NVDA, JAWS ou VoiceOver, en priorité le Memory Challenge et ses annonces dynamiques.
2. Effectuer une session navigateur réelle à 200 % de zoom et documenter les résultats.
3. Explorer une divulgation progressive accessible pour Terre 2046 et les résultats du Future Lab sur mobile.
4. Alléger le JavaScript initial de Terre 2046 (`d3-geo` et `world-atlas`) si le budget de performance mobile simulé devient une exigence stricte.

