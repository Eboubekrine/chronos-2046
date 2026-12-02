# CHRONOS 2046 — État du projet

_Mis à jour le 2026-12-02._

## ⛔ Garde-fou de conformité : développement EN PAUSE

D'après le site officiel (https://www.nuitdelinfo.com/ et https://www.nuitdelinfo.com/faq/), lu le 2026-12-02 :

- La Nuit a lieu du **jeudi 3 décembre 2026 à 16h39 au vendredi 4 décembre 2026 à 8h01**.
- « Le sujet reste secret jusqu'au démarrage de la Nuit : ni le thème ni le partenaire porteur ne sera dévoilé avant cette date. »
- Objectif : « réaliser une application informatique avec votre équipe en une nuit », « dans un site mis à disposition par votre campus ».
- « Le vendredi matin, au lever du Soleil, les développements sont figés. »
- Le site ne contient pas de règle explicite sur le code préexistant ou les outils d'IA. La liste des « outils autorisés » n'est pas publiée sur les pages consultées.
- Les règlements des défis partenaires ne sont pas disponibles localement.

**Conséquence** : aucun code de compétition (T01b à T15), aucune installation de dépendances, aucun push ni déploiement n'aura lieu avant que l'équipe ait obtenu confirmation écrite de l'organisation (site local ou national) que c'est autorisé.

**Point à clarifier** : le dépôt contient déjà un prototype construit sur le sujet 2026, alors que le sujet est censé rester secret jusqu'au 3/12 à 16h39.

L'arrivée de l'heure officielle de début ne lève **pas** automatiquement B1 (décision du 2026-12-02). Si la réutilisation est refusée, l'équipe suivra les instructions des organisateurs et partira d'un point de départ autorisé, sans réécrire l'historique git.

Pour lever B1, consigner ici : la date, l'interlocuteur, la décision et le périmètre autorisé.

## Tâches

Le Blueprint v1.0 a été intégré par l'équipe (commit `26004d4`) et réconcilié avec l'audit dans [EXECUTION-PLAN.md](EXECUTION-PLAN.md). Le backlog de référence est désormais [TASKS.md](../TASKS.md), avec les identifiants du Blueprint.

| Tâche | État | Notes |
|---|---|---|
| T00 Règlement et périmètre | ⛔ Bloqué | B1 : décision écrite de l'organisation attendue |
| T01 Audit et build initial | ✅ Terminé | `docs/AUDIT.md` ; build OK en copie isolée |
| Git et commit de référence | ✅ Terminé | `0e3eea1`, prototype non modifié, aucun secret détecté |
| Intégration du Blueprint | ✅ Terminé | `26004d4` (équipe) |
| Réconciliation et plan d'exécution | ✅ Terminé | `docs/EXECUTION-PLAN.md`, `TASKS.md` v1.1 (`c8e44b0`) |
| DOC-11 Synchronisation documentaire v1.1 | ✅ Terminé | voir le journal ci-dessous |
| T01b à T15 | ⏸ En pause | garde-fou de conformité ; voir TASKS.md |

## Blocages ouverts

Le détail est dans la section 8 d'EXECUTION-PLAN.md.

- **B1** Conformité (sujet, réutilisation du prototype, début, IA, outils autorisés).
- **B2** Équipe et propriétaires.
- **B3** Déploiement Vercel autorisé.
- **B4** Défis partenaires.
- **B5** Licences des images.
- **B6** Arbitrage visuel en navigateur.
- ~~**B7** Citation de Karikó~~ : levé le 2026-12-02 (citation retirée sauf source faisant autorité).

## Résultats de référence (copie isolée, 2026-12-02)

- `pnpm install --frozen-lockfile --ignore-scripts` : OK
- `tsc --noEmit` : 0 erreur
- `next build` : OK, 37 pages
- `pnpm audit --prod` : 31 vulnérabilités (1 critique, 2 hautes), toutes via `shadcn`
- lint et tests : non configurés

## Installation reproductible

```bash
corepack enable   # ou : npx pnpm@<version> …
pnpm install --frozen-lockfile
pnpm build
```

La version de pnpm est fixée par `packageManager` (`pnpm@12.3.4`) dans `package.json`.

## Décisions approuvées

Retenues lors de la revue de l'audit :

- Conserver Next, React, TypeScript, Tailwind et le prototype v0 ; Stitch sert de référence artistique.
- Monolithe modulaire, sans backend obligatoire, sans authentification obligatoire.
- Firebase plus tard, pour les fonctions communautaires.
- Retirer Vercel Analytics de la version initiale.
- Mode jury conservé, mais isolé : il ne doit jamais modifier la progression réelle.
- Expériences signature : Portail temporel, Musée vivant, Future Lab, Memory Challenge.

Décisions v1.1, approbation du plan d'exécution (2026-12-02) :

- **D-01** CHR-16 Memory Challenge approuvé en P0.
- **D-02** CHR-17 mode démonstration isolé approuvé.
- **D-03** Citation attribuée à Karikó retirée, sauf source faisant autorité.
- **D-04** Mention visible sur les illustrations artistiques ou générées.
- **D-05** Format des coordonnées corrigé (docs/04).
- **D-06** Introduction automatique ≤ 15 s.
- **D-07** Épilogue court pour tous ; restauration complète conservée comme accomplissement supplémentaire.
- **D-08** Score global unique retiré du Future Lab ; indicateurs multiples avec compromis expliqués.
- **D-09** Allocations individuelles de 0 à 100 sous budget global de 100.
- **D-10** Couleurs des salles alignées (docs/04).
- **D-11** 20 archives conservées sous réserve de vérification ; objectif 24.
- **D-12** Firebase différé jusqu'à stabilité du frontend.
- **D-13** Les identifiants d'EXECUTION-PLAN.md font référence.

## Journal des tâches

Format pour chaque tâche : identifiant, résumé, fichiers, critères d'acceptation, résultats de tests réels, problèmes restants, commit, prochaine tâche éligible. Statuts de vérification : **implémenté**, **testé**, **partiellement testé**, **non vérifié**.

### DOC-11 — Synchronisation documentaire v1.1 (2026-12-02)

- **Résumé** : report des décisions D-01 à D-13 dans les documents de référence, sans supprimer le texte d'origine du Blueprint. Les ajouts sont marqués « v1.1 ».
- **Fichiers** : AGENTS.md, CLAUDE.md, TASKS.md, docs/01, 03, 04, 07, 08, 10, 12, 13, 15, 16, docs/EXECUTION-PLAN.md, docs/STATUS.md.
- **Critères d'acceptation** : chaque décision apparaît dans le document thématique concerné ; aucune contradiction restante entre TASKS, EXECUTION-PLAN et les spécifications ; historique et backlog v1.0 conservés.
- **Tests** : sans objet (documentation uniquement). Les contrastes de doc 04 ont été calculés par formule WCAG avec Node ; ils ne sont **pas vérifiés en navigateur**.
- **Problèmes restants** : B1 à B6.
- **Commit** : voir `git log` (commit « docs: synchronisation v1.1 »).
- **Prochaine tâche éligible** : aucune tant que B1 n'est pas levé ; ensuite T01b (G0), puis la vague 1 de G1 (T02a, T03, T02c).

