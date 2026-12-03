# Exploitation de la communauté CHRONOS

## Développement local

Les tests doivent toujours utiliser un projet dont l’identifiant commence par `demo-` :

```bash
pnpm --dir backend/functions typecheck
pnpm --dir backend/functions lint
pnpm --dir backend/functions test
pnpm --dir backend/functions test:emulator
```

Le script `assert-demo-project.mjs` refuse explicitement `limam-prod`. Les règles locales refusent toute lecture/écriture client sur les huit collections CHRONOS, même pour un utilisateur portant un claim générique `admin`.

## Approbations encore requises

- Enregistrer la Web App `chronos-2046` et fournir ses valeurs publiques Vercel ; aucune clé de service n’est utilisée dans le frontend.
- Autoriser le domaine Vercel final dans Auth/App Check/CORS.
- Créer et stocker `CHRONOS_CURSOR_SECRET` via le gestionnaire de secrets Firebase.
- Définir `CHRONOS_ALLOWED_ORIGINS` avec les origines exactes, jamais `*`.
- Désigner explicitement les modérateurs dans `chronos_moderators/{uid}` ; aucun utilisateur existant ne reçoit ce droit automatiquement.
- Revoir les index proposés et l’intégration aux règles partagées avant tout déploiement séparé de règles/index.
- Confirmer IAM, quotas, budget/alertes et service account d’exécution.

## Checklist avant déploiement

1. Refaire l’inventaire des fonctions et confirmer l’absence des onze noms `chronos*`.
2. TypeScript, ESLint, tests unitaires, règles émulateur, build frontend et parcours Playwright verts.
3. Audit de dépendances production sans vulnérabilité haute/critique.
4. Vérifier App Check avec l’application CHRONOS réelle en observation, puis décider séparément d’un enforcement ; ne pas changer l’enforcement global des applications existantes.
5. Vérifier CORS et CSP sur l’URL Vercel finale.
6. Tester un visiteur sans compte, un utilisateur Firebase ordinaire et un modérateur CHRONOS explicite.
7. Confirmer `minInstances=0`, `maxInstances=3`, 256 MiB, 30 s, concurrence 40 ; observer invocations et lectures/écritures avant toute hausse.
8. Faire approuver le changement, sauvegarder l’inventaire et identifier la révision précédente.

Commande préparée, **à ne pas exécuter sans autorisation** :

```bash
firebase deploy --only functions:chronos --project limam-prod
```

Ne jamais lancer `firebase deploy` sans `--only functions:chronos`. Les règles et index ne sont pas inclus dans cette commande.

## Smoke tests de production proposés

- Health check : nom/région corrects, aucune donnée interne.
- GET publics : uniquement `approved`, limite ≤ 24, curseur altéré refusé.
- Création : consentement absent refusé ; App Check absent refusé ; même clé d’idempotence = même contribution `pending`.
- Auth ordinaire : aucun accès modération/suppression.
- Modérateur CHRONOS : approbation, statistique agrégée et log d’audit atomiques.
- Signalement puis suppression : contenu retiré, log conservé, statistique décrémentée.
- Mode démo : aucune requête d’écriture.
- Panne backend : le musée, la progression et la capsule privée restent utilisables.

## Retour arrière

Ne supprimer et ne redéployer aucune fonction tierce. Conserver le commit/tag et la liste des révisions avant publication. En cas de défaut : bloquer les origines CHRONOS, revenir au dernier commit backend validé puis redéployer **uniquement** `functions:chronos`. Si les fonctions doivent être désactivées ou supprimées, une autorisation destructive distincte et la liste exacte des onze cibles sont requises. Les contributions restent en Firestore jusqu’à une décision explicite de conservation/suppression.
