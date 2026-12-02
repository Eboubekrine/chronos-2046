# Instructions communes aux agents CHRONOS 2046

- Lire README et docs/01 à 17 avant de modifier le produit. Le PDF officiel fourni prime sur les idées créatives ; signaler toute ambiguïté.
- Vérifier le règlement, le périmètre autorisé, les branches et les changements locaux. Ne jamais effacer, réinitialiser ou écraser les travaux d'autrui. Ne pas déployer ni engager de dépenses sans autorisation.
- Auditer l'export existant et conserver les routes et composants utiles. Ne pas reconstruire le projet ni importer automatiquement le HTML Stitch. Valider les dépendances et versions à partir du manifeste et du lockfile ; ne pas inventer de résultats.
- Priorité absolue : P0 fonctionnel sans backend, contenu historique sourcé, fiction explicite, accessibilité et fluidité. Aucun compte requis.
- Un module, un responsable, une branche courte. Contrats partagés modifiés par accord du responsable Core. Ne pas éditer simultanément les mêmes fichiers. Tests avec chaque changement.
- Pas de secrets, données privées, faux témoignages non étiquetés, fausses sources ni mesures de performance inventées. Ne pas contourner les vérifications TypeScript.
- Après chaque tâche : fournir fichiers modifiés, tests réellement exécutés et résultats, limitations, tâches restantes. Actualiser docs/STATUS.md. Si bloqué, isoler et documenter le problème ; ne pas masquer un échec.
- Respecter les préférences de mouvement réduit, la navigation clavier et le mobile. Les animations ne bloquent jamais la visite.
- Toute modification de contrat, de budget cloud ou de périmètre P0 doit être explicite. Les P2 ne commencent qu'après validation P0.

## Compléments v1.1 (2026-12-02)
- Référence d'exécution : docs/EXECUTION-PLAN.md fait foi pour les identifiants de tâches, la propriété des fichiers, les dépendances et les portes G0–G5. Décisions produit : docs/03 § Décisions v1.1 et § Signatures. Le backlog est dans TASKS.md.
- Quatre signatures P0 : portail temporel, musée vivant, Future Lab, Memory Challenge (CHR-16). Le mode démo (CHR-17) est isolé et n'écrit jamais dans la progression du visiteur.
- Garde-fou de conformité : aucune modification du code applicatif, installation de dépendances, push ou déploiement tant que le blocage B1 n'est pas levé explicitement dans docs/STATUS.md. L'arrivée de l'heure officielle de début n'autorise pas, à elle seule, la réutilisation du code préparé avant la Nuit. Si cette réutilisation est refusée, suivre les instructions des organisateurs et partir d'un point de départ autorisé, sans réécrire l'historique git.
- Parallélisme : un agent par module, dans un worktree git isolé sur une branche `feat/<id>`, avec un périmètre de fichiers fermé. Le lead possède les contrats partagés, l'intégration et les portes qualité. Les fichiers partagés listés dans EXECUTION-PLAN § 5 sont modifiés séquentiellement.
- Compte rendu dans docs/STATUS.md pour chaque tâche : identifiant, résumé, fichiers modifiés, critères d'acceptation, résultats de tests réellement exécutés, problèmes restants, commit, prochaine tâche éligible. Distinguer « implémenté », « testé », « partiellement testé » et « non vérifié ».
- N'escalader que les décisions réellement bloquantes, la conformité, les changements destructifs et les écarts significatifs de périmètre.
