# Registre des sources : Mauritanie et Nouakchott 2046

Sources utilisées par l'exposition `/nouakchott-2046` (`lib/nouakchott-data.ts`) et par la région Mauritanie de Terre 2046 (`components/earth/earth-data.ts`). Le lead fusionne ce registre dans docs/SOURCES.md.

Date de consultation de toutes les sources ci-dessous : **2026-12-03**. Vérifié par : agent de développement (Claude), avec relecture des passages cités.

Statuts :
- **page-lue** : la page ou le document a été ouvert, et l'affirmation, chiffres compris, y figure. Le texte des PDF a été extrait (pdftotext) puis relu.
- **extrait** : le site refuse la lecture automatique (HTTP 403). L'affirmation a été lue dans l'extrait du moteur de recherche pour cette URL exacte. Ces sources ne servent que de complément ou de source unique pour une date d'inscription UNESCO.

Les vignettes 2046 et les scénarios de Terre 2046 sont des fictions. Ils n'ont pas de source et ne contiennent aucun chiffre ; les tests le vérifient.

| Clé (`NK_SOURCES`) | Affirmation utilisée (ids) | URL | Statut |
|---|---|---|---|
| wbBlogMer | Nouakchott se situe en grande partie sous le niveau de la mer et est exposée à la remontée de la nappe, aux intrusions marines et aux fortes pluies ; des inondations graves, parfois meurtrières (nk-climat-nappe). Source : billet de blog de la Banque mondiale (2015), pas un rapport formel. | https://blogs.worldbank.org/en/voices/mauritania-s-race-against-rising-sea | page-lue |
| wbWacaPid | Hausse du niveau de la mer de 0,3 m d'ici 2050 en Mauritanie ; protéger le cordon dunaire de Nouakchott est essentiel (nk-littoral-mer). Pêche : 2,8 % du PIB, environ 66 000 emplois directs et 300 000 indirects, 20 % des recettes d'exportation ; deuxième producteur et exportateur africain (mr-peche). | https://documents1.worldbank.org/curated/en/099012126194019234/pdf/P509153-6a76b42a-6b12-477b-94bc-b3801393ee06.pdf | page-lue |
| wbWacaLaunch | Lancement de WACA+ en Mauritanie (communiqué daté du 28 avril 2026) ; 212 M$ pour une première phase Bénin–Mauritanie ; renforcement du cordon dunaire qui protège Nouakchott (nk-littoral-waca). | https://www.worldbank.org/en/news/press-release/2026/04/30/strengthening-coastal-resilience-and-the-blue-economy-in-west-africa-launch-of-waca-in-mauritania | page-lue |
| opecAftout | Prise d'eau du projet Aftout Es-Saheli sur le fleuve Sénégal, à environ 200 km de Nouakchott ; projet indiqué « Completed » (nk-eau-aftout, mr-eau). | https://opecfund.org/operations/list/aftout-es-saheli-water-supply-project | page-lue |
| afdbAftout | Près d'un million d'habitants de Nouakchott et de sa banlieue ont accès à l'eau potable grâce au projet (nk-eau-acces, mr-eau). Article de la BAD repris par AllAfrica, avril 2020. | https://fr.allafrica.com/stories/202004010873.html | page-lue |
| irenaRra | La centrale solaire Cheikh Zayed (15 MWc), mise en service en 2013, fournit 7 % de l'électricité de Nouakchott ; un parc éolien de 30 MW, en construction depuis 2014 et financé par l'État et le Fonds arabe pour le développement économique et social (nk-energie-solaire, mr-solaire). | https://www.irena.org/-/media/Files/IRENA/RRA/Country-Report/IRENA_RRA_Mauritania_EN_2015.pdf | page-lue |
| wbElectricite | Accès à l'électricité : 52,2 % en 2024 et 49 % en 2022 (nk-energie-acces, mr-solaire). Valeurs lues dans l'API officielle des Indicateurs du développement dans le monde ; la page data.worldbank.org refuse la lecture automatique. | https://api.worldbank.org/v2/country/MRT/indicator/EG.ELC.ACCS.ZS?format=json&mrv=3 | page-lue |
| wbTransport | Les taxis collectifs assurent près de 90 % des déplacements en transport collectif ; plus de la moitié des actifs vont au travail à pied (nk-transport-taxis). | https://documents1.worldbank.org/curated/en/878001625140712976/pdf/Mauritania-Transport-Policy-Note.pdf | page-lue |
| euArenddre | Le projet ARENDDRE (UE, 2020–2024) accompagne l'élaboration du plan de mobilité urbaine durable de Nouakchott (nk-transport-pmud). | https://www.eeas.europa.eu/delegations/mauritania/arenddre-support-nouakchott-region-resilient-and-equitable-sustainable-development_en | page-lue |
| dataPolicyDechets | 75,6 % des chefs de ménage de Nouakchott sans accès aux services de gestion des déchets (enquête JICA 2018 citée par l'article) ; depuis juillet 2016, quatre opérateurs privés se partagent la collecte et le transport (nk-dechets-acces, nk-dechets-operateurs). Revue Data & Policy, 2024. | https://www.cambridge.org/core/product/D24D39C8D10E1DB63FE8CCB5F67E1E1D | page-lue |
| gretKebbe | Nouakchott instituée capitale administrative en 1957, alors bourgade de 500 habitants ; urbanisation galopante à partir des années 1970, sous l'effet de la sécheresse et de l'exode rural (nk-urbanisme-origine). Source : le Gret, une ONG. | https://gret.org/wp-content/uploads/2021/12/Experience-Mauritanie_VF.pdf | page-lue |
| ansadeRgph | Au RGPH 2023, Nouakchott abrite 29,4 % de la population totale (nk-urbanisme-recensement). Document de l'ANSADE hébergé par un tiers (centre-rachad.org) ; aucune copie trouvée sur ansade.mr. | https://centre-rachad.org/wp-content/uploads/2024/10/Depliant-RGPH5_vf.pdf | page-lue |
| tanguyInsaniyat | « Kebba » (renvoie aux dépotoirs proches de la ville) et « gazra » (« pris de force ») désignent les quartiers irréguliers ; environ 300 000 habitants y vivaient vers 2000, selon une estimation (nk-urbanisme-kebba). | https://insaniyat.crasc.dz/en/article/lurbanisation-irreguliere-a-nouakchott-1960-2000-linstitution-de-la-norme-legal-illegal | page-lue |
| wbInternet | 45,8 % de la population utilise Internet en 2024 (Banque mondiale, d'après l'UIT) (nk-numerique-usage). Valeur lue dans l'API officielle. | https://api.worldbank.org/v2/country/MRT/indicator/IT.NET.USER.ZS?format=json&mrv=3 | page-lue |
| wbNumerique | Le câble ACE porte plus de 90 % du trafic international ; l'incident du 6 juin 2024 a provoqué une coupure quasi totale d'Internet (nk-numerique-cable). | https://documents1.worldbank.org/curated/en/099062725084035551/pdf/P502279-04508ee8-cc50-4689-a658-d9aa34c3dd1a.pdf | page-lue |
| wbAgriculture | La production agricole provient surtout des périmètres irrigués de la vallée du fleuve Sénégal ; les rendements de riz atteignent environ 5 t/ha, parmi les plus élevés d'Afrique subsaharienne (mr-riz). | https://documents1.worldbank.org/curated/en/472511551636875532/pdf/Concept-Project-Information-Document-PID-Integrated-Agriculture-and-Livestock-in-Rainfed-Areas-P168847.pdf | page-lue |
| iucnArguin | Banc d'Arguin inscrit en 1989 ; plus de 2 millions de limicoles y hivernent ; c'est la plus grande zone d'alimentation, de nourricerie et de frai pour les poissons d'Afrique de l'Ouest (mr-arguin). Source : UICN, organe consultatif de l'UNESCO pour les sites naturels. | https://worldheritageoutlook.iucn.org/node/1036 | page-lue |
| unescoArguin | Inscription en 1989, critères (ix) et (x) (mr-arguin, source complémentaire). | https://whc.unesco.org/en/list/506/ | extrait (403) |
| unescoKsour | Anciens ksour de Ouadane, Chinguetti, Tichitt et Oualata : villes étapes des routes caravanières transsahariennes, inscrites au patrimoine mondial en 1996 (mr-ksour). | https://whc.unesco.org/en/list/750/ | extrait (403) |

Faits de la région Mauritanie antérieurs à cette tâche (mr-degradation, mr-muraille) : sources CNULCD, déjà consignées dans docs/SOURCES.md, inchangées.

## Affirmations écartées ou non vérifiées

- **Inondations de 2013 à Nouakchott** (bilan OCHA) : la page source refuse la lecture. Non utilisé ; seule la formulation générale de la Banque mondiale est reprise.
- **Part précise de la ville sous le niveau de la mer** (« environ 60 % ») : vue seulement dans des extraits de presse. Non utilisée.
- **Date de mise en service du parc éolien de Nouakchott** (2015 ou 2016) : aucune source institutionnelle trouvée. Le texte dit seulement « en construction depuis 2014 ».
- **Centrale solaire de Toujounine et part actuelle des renouvelables** : non vérifiées. Non utilisées.
- **Projet de BRT ou de tramway à Nouakchott** : aucune source institutionnelle trouvée. Les bus rapides n'apparaissent que dans la fiction 2046.
- **Tonnage des déchets et taux de collecte récent** : seulement des chiffres de presse ou anciens. Non utilisés.
- **Fondation de la ville en 1958** : la source vérifiée (Gret) indique 1957, date retenue.
- **Population de la ville au recensement de 2013** : vue seulement via Wikipédia ou citypopulation. Non utilisée.
- **Potentiel d'hydrogène vert (12 Mt/an)** : vu seulement via un site non institutionnel. Non utilisé.
- **Code de l'hydrogène vert (2024), d'après la base de politiques de l'AIE** (https://www.iea.org/policies/28837-green-hydrogen-code) : page lue, mais pas utilisée dans le contenu. Le numéro de loi n'apparaît que dans des extraits.
- **Article du PNUD sur la gestion des déchets solides en Mauritanie** : la page refuse la lecture (403). Non utilisé.
