# CHRONOS 2046 — Registre des sources et des médias

_Tâche T03 (agent Data). Dernière mise à jour : 2026-12-02. Données concernées : `lib/museum-data.ts`._

## Légende des statuts

| Statut | Signification |
|---|---|
| **Vérifié (page lue)** | La page citée a été ouverte le 2026-12-02 et le fait y figure (ou est directement déductible). |
| **Vérifié (extrait)** | La page citée n'a pas pu être ouverte par l'outil (HTTP 403 ou contenu vide). Le fait a été confirmé par des extraits de résultats de recherche renvoyant à cette page ou à une page de la même institution. À rouvrir manuellement avant la soumission. |
| **Partiel** | Une partie du fait est vérifiée ; le reste est signalé. |
| **À vérifier** | Non confirmé. La formulation a été rendue prudente ou le fait retiré. |
| **Retiré** | Fait ou citation non vérifiable, supprimé des données. |
| **Fiction** | Scénario imaginé, sans prétention factuelle ; aucune source requise. |

« Consultée le » vaut **2026-12-02** pour tous les éléments ci-dessous. « Vérifié par » : agent Data (T03), relecture humaine à prévoir (le responsable contenu doit confirmer avant la soumission). Aucun accord ni validation humaine n'est supposé.

## 1. Archives réelles (statut « historique »)

### GAÏA

| id | Claim (tel que publié) | Source | Statut |
|---|---|---|---|
| `grande-muraille-verte` | Initiative lancée en 2007 par l'Union africaine | [CNULCD — GGWI](https://www.unccd.int/our-work/ggwi) : « Launched in 2007 by the African Union » | Vérifié (page lue) |
| | Objectif de restaurer 100 millions d'hectares d'ici 2030 | Même page | Vérifié (page lue) |
| | Mise en œuvre dans plus de vingt pays africains (22) | Même page : « implemented across 22 African countries » | Vérifié (page lue) |
| | La Mauritanie participe | Non présent sur la page lue | À vérifier (le texte dit seulement « dont la Mauritanie ») |
| | ~~« 11 pays du Sahel »~~ | Chiffre d'origine du prototype, contredit par la page (22 pays) | Retiré |
| | ~~« Des millions d'hectares restaurés et des milliers d'emplois verts »~~ | La page lue ne donne aucun chiffre de résultat | Retiré (remplacé par l'objectif 2030 et une mention prudente) |
| | ~~Demi-lunes, zaï, régénération naturelle assistée, pépinières communautaires~~ | Absent de la page lue | Retiré du mécanisme (remplacé par une formulation générale) |
| `cadre-kunming-montreal` | Cadre adopté en décembre 2022 à la COP15 ; 23 cibles pour 2030 | [CBD — GBF](https://www.cbd.int/gbf) | Vérifié (page lue) |
| | Cible 3 : au moins 30 % des zones terrestres, côtières et marines conservées ; reconnaissance des droits des peuples autochtones | [CBD — Texte final](https://www.cbd.int/article/cop15-final-text-kunming-montreal-gbf-221222) | Vérifié (page lue) |
| | Cible 2 : au moins 30 % des écosystèmes dégradés en restauration | Même page | Vérifié (page lue) |
| | Environ un million d'espèces menacées d'extinction (IPBES 2019) | [IPBES — communiqué du 6 mai 2019](https://www.ipbes.net/news/Media-Release-Global-Assessment) | Vérifié (page lue) |
| | ~~« 196 pays adoptent »~~ | Les pages lues ne donnent pas ce nombre ; formulation remplacée par « les Parties à la Convention » | Retiré |
| | Date exacte (19 décembre 2022 en général) | Non confirmée par les pages lues (document daté du 18/12, communiqué du 22/12) | Non publiée : seul « décembre 2022 » figure |

### ENERGIA

| id | Claim | Source | Statut |
|---|---|---|---|
| `accord-de-paris` | Adopté le 12 décembre 2015 par 196 Parties ; « bien en dessous de 2 °C » et efforts vers 1,5 °C ; contributions nationales sur un cycle de cinq ans | [CCNUCC — The Paris Agreement](https://unfccc.int/process-and-meetings/the-paris-agreement) | Vérifié (page lue ; le contenu renvoyé par l'outil était un résumé de points clés, à relire en direct) |
| | « 195 États et l'Union européenne » | Découle des 196 Parties ; non lu explicitement | Partiel |
| | Ancienne page française (`/fr/a-propos-des-ndcs/l-accord-de-paris`) | Contenu vide à la consultation | URL remplacée |
| | ~~« Il a orienté les politiques énergétiques mondiales et accéléré l'essor des renouvelables »~~ | Affirmation causale non sourcée | Retiré (formulation prudente) |
| `ignition-fusion` | 5 décembre 2022 ; 2,05 MJ d'énergie laser pour 3,15 MJ d'énergie de fusion ; jusqu'à 192 faisceaux laser dans un cylindre creux d'environ 1 cm | [LLNL — Achieving fusion ignition](https://lmf.llnl.gov/science/achieving-fusion-ignition) | Vérifié (page lue) |
| | ~~« capsule de deutérium-tritium », « conditions proches du cœur des étoiles »~~ | La page parle d'isotopes d'hydrogène dans la capsule, pas de « D-T » ni de cœur d'étoile | Retiré / reformulé |
| | ~~« une centrale commerciale reste un défi de plusieurs décennies »~~ | Prévision non sourcée | Reformulé (« défi considérable ») |
| | URL d'origine `lasers.llnl.gov/...` | Redirection 301 vers `lmf.llnl.gov` | URL mise à jour |

### VITA

| id | Claim | Source | Statut |
|---|---|---|---|
| `crispr` | En 2012, Charpentier et Doudna montrent que Cas9 peut être programmé par un ARN guide pour couper l'ADN en un site choisi ; prix Nobel de chimie 2020 « for the development of a method for genome editing » | [Nobel — Chemistry 2020, communiqué](https://www.nobelprize.org/prizes/chemistry/2020/press-release/) (HTTP 403 à l'ouverture) | Vérifié (extrait) |
| | Décembre 2023 : la FDA approuve Casgevy, première thérapie CRISPR/Cas9, pour des patients drépanocytaires (12 ans et plus) | [FDA — communiqué du 8 décembre 2023](https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease) | Vérifié (page lue) |
| | ~~« maladie très présente en Afrique »~~ | Non sourcé dans le registre | Retiré |
| | Lieux « Berkeley & Umeå » | Non vérifié | À vérifier (affiliations en 2012 ; coordonnées de Berkeley seulement) |
| `vaccins-arnm` | Prix Nobel de physiologie ou médecine 2023 à Karikó et Weissman « for their discoveries concerning nucleoside base modifications that enabled the development of effective mRNA vaccines against COVID-19 » | [Nobel — Medicine 2023, communiqué](https://www.nobelprize.org/prizes/medicine/2023/press-release/) (HTTP 403 à l'ouverture) | Vérifié (extrait) |
| | Vaccins développés « en 2020 », à une vitesse inédite | Sources non lues (dates d'autorisation) | À vérifier (formulation prudente, sans date d'autorisation ni « moins d'un an ») |
| | ~~« Des millions de vies sauvées »~~ | Aucune source consultée | Retiré |
| `vaccin-paludisme` | 6 octobre 2021 : l'OMS recommande RTS,S pour les enfants des régions à transmission modérée à forte ; 4 doses dès 5 mois ; pilote au Ghana, Kenya, Malawi ; réduction de 30 % des cas graves et mortels ; plus de 260 000 enfants africains de moins de cinq ans meurent du paludisme chaque année | [OMS — communiqué du 6 octobre 2021](https://www.who.int/fr/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk) | Vérifié (page lue) |
| | ~~« plus de 400 000 personnes par an »~~ | Chiffre du prototype non retrouvé dans la source | Retiré (remplacé par le chiffre de l'OMS) |
| | ~~« suivi par le vaccin R21 en 2023 »~~ | Source non consultée | Retiré |

### NEXUS

| id | Claim | Source | Statut |
|---|---|---|---|
| `m-pesa` | Lancé en mars 2007 par Safaricom (associé de Vodafone) ; dépôt d'espèces chez un agent, envoi à un autre numéro, retrait chez un agent ; conçu pour téléphones basiques | [Vodafone — The story of M-Pesa](https://www.vodafone.com/news/newsroom/digital-society/m-pesa-created) | Vérifié (page lue ; le jour exact n'y figure pas, seul « mars 2007 » est publié) |
| | ~~« La majorité des Kényans n'avaient pas accès à un compte bancaire »~~ | Non sourcé | Retiré (reformulé) |
| | ~~« des dizaines de milliers d'agents », « révolution de l'inclusion financière »~~ | Non sourcé | Retiré / reformulé prudemment |
| | Page Safaricom d'origine | HTTP 403 à l'ouverture | Remplacée |
| `rgpd` | Règlement (UE) 2016/679 du 27 avril 2016 ; droits d'accès, d'effacement, à la portabilité ; consentement | [CNIL — texte du RGPD](https://www.cnil.fr/fr/reglement-europeen-protection-donnees) | Vérifié (page lue, 100 000 premiers caractères) |
| | Applicable depuis le 25 mai 2018 ; amendes jusqu'à 20 M€ ou 4 % du chiffre d'affaires annuel mondial | [CNIL — ce qui change pour les professionnels](https://www.cnil.fr/fr/comprendre-le-rgpd/reglement-general-sur-la-protection-des-donnees-ce-qui-change-pour-les-professionnels) ; EDPB, CNIL (extraits de recherche) | Vérifié (extrait) ; EUR-Lex (art. 83 et 99) non lisible par l'outil |
| | ~~« Il a inspiré de nombreuses lois dans le monde »~~ | Non sourcé | Retiré |
| `cryptographie-post-quantique` | 13 août 2024 : le NIST publie les trois premiers standards (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA) ; processus de huit ans, experts de nombreux pays | [NIST — communiqué](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) | Vérifié (page lue) |
| | ~~« dont de nombreuses équipes européennes »~~ | La page cite 25 pays, pas l'Europe | Retiré |

### HUMANIA

| id | Claim | Source | Statut |
|---|---|---|---|
| `khan-academy` | Khan Academy est une organisation à but non lucratif fondée par Sal Khan | [Khan Academy — blog](https://blog.khanacademy.org/did-you-know-khan-academy-is-a-nonprofit) | Vérifié (page lue) |
| | Création en 2008 | Extraits de recherche (Khan Academy, Charity Navigator) ; non présent sur la page lue | Vérifié (extrait) |
| | Plus de 100 millions d'apprenants inscrits | Charity Navigator (> 140 millions) et Berkeley Haas (> 150 millions), extraits de recherche | Vérifié (extrait) ; chiffre d'origine tierce, à actualiser |
| | ~~« vidéos créées pour aider sa cousine »~~, ~~« traductions communautaires, dont le français »~~, ~~« exercices adaptatifs »~~ | Non vérifié dans les pages lues | Retiré |
| | Page « À propos » d'origine | Ne se charge pas sans JavaScript | Remplacée |
| `odd-2030` | Agenda 2030 adopté en septembre 2015 ; 17 ODD, 169 cibles ; accepté par tous les pays | [ONU — Agenda 2030](https://sdgs.un.org/2030agenda) | Vérifié (page lue) |
| | ~~« 193 États membres »~~ | La page lue dit « tous les pays » sans ce nombre | Retiré |
| | ~~« Suivi annuel par indicateurs »~~ | Non lu | Reformulé (« un suivi régulier des progrès ») |
| | Ancienne URL `un.org/sustainabledevelopment/fr/...` | HTTP 403 à l'ouverture | Remplacée |

### AQUA

| id | Claim | Source | Statut |
|---|---|---|---|
| `droit-eau` | 28 juillet 2010, résolution 64/292 : 122 voix pour, aucune contre, 41 abstentions ; reconnaît le droit à une eau potable salubre et propre et à l'assainissement ; projet présenté par la Bolivie ; appel aux financements et transferts de technologie | [ONU — communiqué GA/10967](https://www.un.org/press/en/2010/ga10967.doc.htm) (HTTP 403 à l'ouverture) ; [A/RES/64/292](https://digitallibrary.un.org/record/687002) | Vérifié (extrait) |
| | La résolution n'est pas contraignante | Nature des résolutions de l'Assemblée générale ; non lu sur la page | Partiel (connaissance générale, à confirmer) |
| | ~~« Obligation pour les États »~~, ~~« intégration dans l'ODD 6 »~~, ~~« droit et non marchandise »~~, ~~« mouvements citoyens »~~ | Inexact ou non sourcé | Retiré |
| | URL d'origine `waterforlifedecade/human_right_to_water.shtml` | HTTP 403 | Remplacée |
| `day-zero` | Janvier 2018 : limite à 50 litres par personne et par jour (niveau 6B) à partir de février 2018 ; « Jour zéro » estimé au 21 avril 2018 | [SAnews, 19 janvier 2018](https://sanews.gov.za/node/37579) | Vérifié (page lue) |
| | Fortes pluies dès juin 2018, report puis écartement du Jour zéro ; baisse marquée de la consommation ; tarification progressive ; eaux grises | Wikipedia « Cape Town water crisis » (page lue, source **secondaire**, non autoritaire) | Partiel : à confirmer par une source municipale ou provinciale |
| | ~~« réduit presque de moitié sa consommation »~~, ~~« tableaux de bord publics »~~ | Non étayé par une source primaire | Retiré / reformulé (« réduit fortement ») |
| | Page de la ville du Cap d'origine | Ne mentionne rien de ces faits | Remplacée |

## 2. Archives de fiction (statut « fiction »)

Aucune source factuelle requise : ces archives portent « scénario imaginé », « fictif » ou « futur possible ». L'étiquette « Futur possible — fiction prospective » doit rester visible dans l'interface (doc 10).

| id | Année | Remarque |
|---|---|---|
| `canopee-sahelienne` | 2041 | Contexte (« les projets de reboisement échouaient souvent ») non sourcé : relève du scénario ; ne pas le présenter comme constat. |
| `hydrogene-nouakchott` | 2039 | Hypothèses (30 % d'énergie locale, 2 millions de personnes) purement fictives. |
| `diagnostic-universel` | 2044 | « 40 maladies, moins d'un euro » : fiction. |
| `bouclier-citoyen` | 2040 | Fiction. Les preuves à divulgation nulle de connaissance existent, mais le scénario n'est pas une prévision. |
| `universite-sahel` | 2036 | Fiction. Chinguetti, Tombouctou, Atar sont des lieux réels ; l'université n'existe pas. |
| `oasis-atmospheriques` | 2043 | Fiction. Le principe de captage d'eau atmosphérique par matériaux poreux (MOF) est un domaine de recherche, non vérifié ici. |

## 3. Personnes et récits

| Élément | Contenu | Source | Statut |
|---|---|---|---|
| Salles : `story` des six salles (GAÏA, ENERGIA, NEXUS, HUMANIA, AQUA, **VITA**) | Témoignages imaginés (« témoignage fictif »), champ `fictional: true` | Aucune (fiction) | Fiction |
| VITA (`room.story`) | **Citation de Katalin Karikó retirée** (« La persévérance est aussi une technologie ») ; remplacée par un témoignage **explicitement fictif** (Awa, infirmière communautaire à Kaédi). Aucune citation réelle. | Aucune | Fiction ; citation Karikó : Retiré (aucune source faisant autorité consignée) |
| `HUMAN_STORIES.kariko` | Citation retirée. Texte reformulé en paraphrase « D'après le comité Nobel », sans guillemets ni première personne : modifications des bases nucléosidiques, vaccins ARNm, prix Nobel 2023, née en Hongrie | [Nobel — Medicine 2023](https://www.nobelprize.org/prizes/medicine/2023/press-release/) ; Nobel « Women who changed science » (naissance en Hongrie, extrait de recherche) | Vérifié (extrait) |
| | ~~« jugées sans avenir », « rétrogradée », « sans financements »~~ | Rapportés par la presse et par l'intéressée elle-même (CNBC, extrait de recherche), non par le comité Nobel ; non vérifiés auprès d'une source primaire | Retiré (à réintroduire seulement avec une source primaire citée « d'après ») |
| `HUMAN_STORIES.mariem`, `.kaedi` | Récits imaginés, citations fictives | Aucune | Fiction |
| `TEXT_STORIES` Wangari Maathai | Green Belt Movement fondé en 1977 ; prix Nobel de la paix 2004 ; le comité Nobel évoque 30 millions d'arbres | [Nobel — Peace 2004, communiqué](https://www.nobelprize.org/prizes/peace/2004/press-release/) ; [faits](https://www.nobelprize.org/prizes/peace/2004/maathai/facts/) | Vérifié (extrait) |
| | ~~« des milliers de femmes », « disparue en 2011 », « son héritage inspire la Grande Muraille Verte »~~ | Non vérifié dans les extraits | Retiré |
| `TEXT_STORIES` William Kamkwamba | Éolienne construite adolescent avec des matériaux de récupération pour sa famille ; période de famine au Malawi ; récit coécrit avec Bryan Mealer, publié en 2009 | [Britannica](https://www.britannica.com/biography/William-Kamkwamba) (extrait de recherche) | Vérifié (extrait) ; l'année de la famine diffère selon les sources (2001 ou 2002) : non publiée |
| | ~~« a fait le tour du monde »~~, ~~« ferme familiale »~~ | Non sourcé | Retiré |
| `TEXT_STORIES` « Vous » | Invitation à agir | — | Fiction |

## 4. Médias : origine et licence

**Origine de toutes les images : à confirmer.** Les dix fichiers de `public/images/` sont très probablement **générés par IA (outil v0)** lors de la construction du prototype ; ni le prompt, ni l'outil, ni la licence n'ont été consignés dans le dépôt. Tant que cette origine n'est pas confirmée, chaque image est déclarée **`imageKind: 'generated'`** avec la mention visible **« Illustration générée »** (docs/04 § Illustrations). Aucun fichier d'image n'a été modifié par T03. Suite : B5 (EXECUTION-PLAN § 8).

| Fichier | Usage | Contenu observé | Type déclaré | Mention visible | Origine / licence | Statut |
|---|---|---|---|---|---|---|
| `room-gaia.png` | Salle GAÏA | Passerelle dans une forêt sous une voûte de béton | generated | Illustration générée | à confirmer (v0 probable) | À confirmer |
| `room-energia.png` | Salle ENERGIA | Sculpture de panneaux solaires autour d'un soleil | generated | Illustration générée | à confirmer | À confirmer |
| `room-vita.png` | Salle VITA | Double hélice d'ADN lumineuse | generated | Illustration générée | à confirmer | À confirmer |
| `room-nexus.png` | Salle NEXUS | Réseau de fibres cyan | generated | Illustration générée | à confirmer | À confirmer |
| `room-humania.png` | Salle HUMANIA | Table tactile dorée, visiteurs | generated | Illustration générée | à confirmer | À confirmer |
| `room-aqua.png` | Salle AQUA | Bassins et cultures verticales | generated | Illustration générée | à confirmer | À confirmer |
| `portrait-teacher.png` | Mariem (fiction) | Institutrice, salle de classe | generated | Illustration générée, personnage fictif | à confirmer | À confirmer |
| `portrait-students.png` | Élèves de Kaédi (fiction) | Trois élèves, pompe solaire | generated | Illustration générée, personnages fictifs | à confirmer | À confirmer |
| `illustration-mrna.png` | Carte Katalin Karikó | Brin d'ARN messager abstrait, sans personne | illustration | Illustration abstraite dessinée en code ; ne représente pas Katalin Karikó | Création du projet (`scripts/make-mrna-illustration.mjs`), aucune licence tierce | Remplace `portrait-scientist.png` (retirée le 2026-12-02) |
| `earth-2046.png` | Hors `museum-data.ts` (usage dans les composants) | Globe terrestre, couronne de satellites, champs solaires sur l'Afrique | non renseigné ici | à renseigner par le module qui l'utilise | à confirmer | À confirmer |

Résolu (2026-12-02) : `portrait-scientist.png` (image générée d'une personne fictive, badge « ROSTOVA », sur la carte d'une personne réelle) a été supprimée et remplacée par une illustration abstraite sans personne. L'historique git conserve l'ancien fichier.

## 5. Éléments non vérifiés restant à traiter par le responsable contenu

1. Rouvrir manuellement les pages en statut « Vérifié (extrait) » (Nobel, ONU, Khan Academy, EDPB/CNIL, Britannica).
2. Confirmer la participation de la Mauritanie à la Grande Muraille Verte et le nombre de Parties de l'Accord de Paris (195 États + UE).
3. Trouver une source primaire municipale (Ville du Cap) pour les mesures de 2018 (tarification, eaux grises, baisse de la consommation) ; Wikipedia ne vaut que comme corroboration.
4. Confirmer les dates d'autorisation des vaccins ARNm (MHRA, FDA, EMA) si l'on veut réintroduire « moins d'un an après... ».
5. Documenter l'origine et la licence des dix images (B5).
6. Les 20 archives sont **conservées** : aucune n'a été retirée ni requalifiée en fiction. Les faits non étayés ont été retirés ou reformulés (voir « Retiré » ci-dessus). Les 14 archives historiques restantes (plus six fictions) portent au moins une source dont la page a été lue ou confirmée par extrait.


## Liste de vérification manuelle (mise à jour 2026-12-02, après relecture des défis et T09)

À rouvrir **à la main** avant toute soumission ou publication (pages illisibles par l'outil, ou sources secondaires) :

- Prix Nobel 2020 (chimie) et 2023 (médecine) : pages nobelprize.org en HTTP 403 ; faits confirmés par extraits de recherche seulement.
- Résolution ONU A/RES/64/292 (droit à l'eau), communiqué GA/10967 et portée juridique (« non contraignante » = jugement partiel ; défi n° 18 « à relire »).
- Accord de Paris : page UNFCCC illisible ; seul le fait « adopté en 2015 » est utilisé dans un défi.
- RGPD : date d'application non lue ; paliers d'amende (20 M€ ou 4 % = palier maximal, il existe aussi 10 M€ ou 2 %).
- Grande Muraille Verte : « mosaïque de pratiques » vérifiée sur une page de la bibliothèque CNULCD (pas sur la page GGWI citée) ; « mise en œuvre coordonnée » non sourcé ; participation de la Mauritanie confirmée par le communiqué CNULCD du 23/04/2024 (T09).
- ODD 2030 : « cibles hors d'atteinte » (rapport ODD 2025) absent des sources de la fiche ; défi n° 26 « à relire ».
- Day Zero / Le Cap : confirmé par le Water Outlook de septembre 2018 de la Ville du Cap (PDF lu par extraction de texte) ; la fiche cite encore Wikipedia au registre.
- CRISPR/Casgevy : autorisation britannique (MHRA, 16/11/2023) confirmée par extrait de recherche seulement.
- Khan Academy : « plus de 100 millions » est exact mais prudent (rapport 2023-2024 : 168,7 M).
- Sources sans date de consultation : Nobel (403), droit à l'eau, CNIL « ce qui change ».
- Illustrations des salles et des récits : origine et licence « à confirmer » (v0 probable).
- Contenu éditorial des 27 défis : relecture automatisée et indépendante faite (docs/CHALLENGE-REVIEW.md) ; **relecture humaine toujours requise**.
