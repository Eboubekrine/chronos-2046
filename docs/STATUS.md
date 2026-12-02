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

**Conséquence** : aucun code de compétition (T0 outillage, T1, T2, T3) ne sera écrit avant que l'équipe ait obtenu confirmation écrite de l'organisation (site local ou national) que c'est autorisé.

**Point à clarifier** : le dépôt contient déjà un prototype construit sur le sujet 2026, alors que le sujet est censé rester secret jusqu'au 3/12 à 16h39.

## Tâches

| Tâche | État | Notes |
|---|---|---|
| Audit (lecture seule) | ✅ Terminé | `docs/AUDIT.md` |
| T0 : git et commit de référence | ✅ Terminé | `0e3eea1`, prototype non modifié, aucun secret détecté |
| T0 : Blueprint | ❌ Introuvable | à fournir par l'équipe |
| T0 : scripts typecheck, lint, test | ⏸ En pause | garde-fou de conformité |
| T1 Contrats données et progression | ⏸ En pause | garde-fou de conformité |
| T2 Dépendances et build | ⏸ En pause | garde-fou de conformité |
| T3 Dialog et motion | ⏸ En pause | garde-fou de conformité |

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
