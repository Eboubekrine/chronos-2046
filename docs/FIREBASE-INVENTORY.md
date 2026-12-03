# Inventaire Firebase en lecture seule — 2026-12-03

Périmètre : métadonnées de configuration de `limam-prod` (projet n° `341624285020`). Aucun document Firestore, compte utilisateur, secret ou donnée métier n’a été lu. Aucune ressource n’a été créée ou modifiée.

## Résultats

- Projet Firebase actif, hébergement existant `limam-prod`.
- Une Web App active, nommée `limam-prod`. Aucune application `chronos-2046` n’est enregistrée.
- 49 Cloud Functions V2 existantes, codebase `default` uniquement, dans `europe-west1` et `us-central1`. Aucun nom `chronos*`, aucun codebase `chronos` : les onze noms réservés sont libres.
- Base Firestore `(default)`, mode Native, édition Standard, région multi-zone `eur3`.
- 49 index composites et 2 surcharges de champs ; aucun index `chronos_*`.
- Règles actives lues : lectures publiques seulement sur des collections explicitement nommées ; accès SHF conditionné par claim et profil ; règle finale `/{document=**}` = refus lecture/écriture. Aucun motif `chronos_*` : les nouvelles collections seraient refusées côté client.
- Auth : email/mot de passe activé ; anonyme et téléphone désactivés ; MFA désactivé. Domaines autorisés : `localhost`, `limam-prod.firebaseapp.com`, `limam-prod.web.app`, `fonds-sante-famille.web.app`.
- App Check : Firestore, Authentication et Storage en `UNENFORCED` (observation) ; configurations web reCAPTCHA v3 et Enterprise présentes pour l’application existante.

## Décisions d’isolation

- Codebase Functions dédié `chronos`, onze exports préfixés `chronos`.
- Huit collections `chronos_*`, accès client refusé ; l’Admin SDK est protégé par les contrôles de chaque endpoint.
- Aucun fournisseur Auth, domaine autorisé, enforcement App Check global, IAM, règle ou index de production n’est modifié.
- La configuration source des déploiements existants n’est pas récupérable par Firebase CLI ; l’inventaire se limite aux ressources effectivement déployées et aux APIs de configuration en lecture seule.

Les règles et index de `backend/firestore/` sont exclusivement destinés à l’émulateur et à la revue. Ils ne figurent pas dans `firebase.json`, afin qu’un déploiement `functions:chronos` ne puisse pas écraser les règles partagées.
