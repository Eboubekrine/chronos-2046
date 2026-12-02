export type RoomSlug = 'gaia' | 'energia' | 'vita' | 'nexus' | 'humania' | 'aqua'
export type ArchiveStatus = 'historique' | 'fiction'
export type Continent = 'Afrique' | 'Europe' | 'Amériques' | 'Asie' | 'Océanie' | 'Monde'

export type Room = {
  slug: RoomSlug
  name: string
  domain: string
  tagline: string
  intro: string
  accent: string
  image: string
  coords: string
  motif: 'contours' | 'rays' | 'helix' | 'mesh' | 'circles' | 'waves'
  story: { quote: string; author: string; role: string }
  actions: string[]
}

export type Archive = {
  id: string
  room: RoomSlug
  year: number
  title: string
  status: ArchiveStatus
  place: string
  country: string
  continent: Continent
  lat: number
  lon: number
  summary: string
  problem: string
  discovery: string
  mechanism: string[]
  contributors: string
  impact: string
  actions: string[]
  related: string[]
  sources?: { label: string; url: string }[]
}

export const ROOMS: Room[] = [
  {
    slug: 'gaia',
    name: 'GAÏA',
    domain: 'Environnement & biodiversité',
    tagline: 'La mémoire des forêts, des sols et du vivant.',
    intro:
      "Dans la salle GAÏA, les murs respirent. Ici sont conservées les décisions qui ont permis au vivant de reprendre sa place — et les futurs où les déserts redeviennent des corridors de vie.",
    accent: '#50C99A',
    image: '/images/room-gaia.png',
    coords: '17.24°N · 15.61°O',
    motif: 'contours',
    story: {
      quote:
        "On ne plante pas un arbre pour soi. On le plante pour quelqu'un qu'on ne rencontrera jamais.",
      author: 'Aïssata, 62 ans',
      role: 'Gardienne de pépinière, Grande Muraille Verte (témoignage fictif)',
    },
    actions: [
      'Participer à un inventaire participatif de biodiversité dans votre quartier.',
      'Remplacer une pelouse par des plantes locales mellifères.',
      'Soutenir une association de reboisement locale ou sahélienne.',
    ],
  },
  {
    slug: 'energia',
    name: 'ENERGIA',
    domain: 'Énergies propres',
    tagline: 'Capturer la lumière, apprivoiser les étoiles.',
    intro:
      "ENERGIA brille d'une lumière d'ambre. Elle raconte comment l'humanité a commencé à se libérer du charbon et du pétrole — et comment le soleil du Sahara pourrait éclairer des continents entiers.",
    accent: '#E9C77B',
    image: '/images/room-energia.png',
    coords: '20.94°N · 17.03°O',
    motif: 'rays',
    story: {
      quote:
        "Mon grand-père vendait du charbon. Ma fille installe des panneaux solaires. Moi, je suis le pont entre les deux.",
      author: 'Moussa, 41 ans',
      role: 'Technicien en reconversion, Nouadhibou (témoignage fictif)',
    },
    actions: [
      'Mesurer et réduire la consommation électrique de votre établissement.',
      'Éteindre les appareils en veille : jusqu’à 10 % d’économie sur la facture.',
      'Proposer un projet solaire participatif à votre commune.',
    ],
  },
  {
    slug: 'vita',
    name: 'VITA',
    domain: 'Santé & médecine',
    tagline: 'Réécrire le code du vivant pour soigner.',
    intro:
      "VITA est une salle silencieuse, baignée d'une lumière corail. On y découvre les percées qui ont transformé la médecine — et les soins de demain, accessibles à tous, partout.",
    accent: '#F4A28C',
    image: '/images/room-vita.png',
    coords: '48.84°N · 2.31°E',
    motif: 'helix',
    story: {
      quote:
        'Pendant des années, personne ne croyait à mes recherches. La persévérance est aussi une technologie.',
      author: 'Inspiré du parcours de Katalin Karikó',
      role: "Biochimiste, prix Nobel 2023",
    },
    actions: [
      'Vérifier et mettre à jour votre carnet de vaccination.',
      'Se former aux gestes de premiers secours (PSC1 ou équivalent).',
      'Devenir donneur de sang ou de moelle osseuse.',
    ],
  },
  {
    slug: 'nexus',
    name: 'NEXUS',
    domain: 'Technologie & cybersécurité',
    tagline: 'Des réseaux qui relient sans enfermer.',
    intro:
      "NEXUS est tissée de fibres lumineuses. Elle conserve l'histoire d'un monde devenu connecté — et la manière dont l'humanité a appris à protéger ses données, sa vie privée et sa liberté.",
    accent: '#54E6E7',
    image: '/images/room-nexus.png',
    coords: '-1.29°S · 36.82°E',
    motif: 'mesh',
    story: {
      quote:
        'Sécuriser un réseau, c’est protéger des personnes. Derrière chaque mot de passe, il y a une vie.',
      author: 'Lina, 19 ans',
      role: 'Étudiante en cybersécurité, Nuit de l’Info (témoignage fictif)',
    },
    actions: [
      'Activer l’authentification à deux facteurs sur vos comptes principaux.',
      'Utiliser un gestionnaire de mots de passe.',
      'Aider une personne âgée à reconnaître les tentatives d’hameçonnage.',
    ],
  },
  {
    slug: 'humania',
    name: 'HUMANIA',
    domain: 'Société, éducation & solidarité',
    tagline: "Le progrès n'existe que s'il est partagé.",
    intro:
      "HUMANIA est la salle la plus chaleureuse du musée. Elle rappelle que les plus grandes inventions sont parfois des idées simples : apprendre ensemble, s'entraider, ne laisser personne de côté.",
    accent: '#E9C77B',
    image: '/images/room-humania.png',
    coords: '18.08°N · 15.97°O',
    motif: 'circles',
    story: {
      quote:
        "Quand un enfant apprend à lire, c'est tout un village qui gagne des yeux.",
      author: 'Mariem, 47 ans',
      role: 'Institutrice à Atar, Mauritanie (témoignage fictif)',
    },
    actions: [
      'Proposer une heure de tutorat bénévole par semaine.',
      'Partager vos compétences dans une ressource éducative libre.',
      'Rejoindre une association de solidarité intergénérationnelle.',
    ],
  },
  {
    slug: 'aqua',
    name: 'AQUA',
    domain: 'Eau & agriculture',
    tagline: 'Chaque goutte est une archive.',
    intro:
      "AQUA reflète la lumière comme une oasis. On y retrace la reconnaissance de l'eau comme droit humain, les crises évitées de justesse et les fermes de demain qui cultivent avec presque rien.",
    accent: '#5EC8E8',
    image: '/images/room-aqua.png',
    coords: '-33.92°S · 18.42°E',
    motif: 'waves',
    story: {
      quote:
        'Nous avons appris à compter l’eau comme on compte l’argent. Puis à la partager comme on partage le pain.',
      author: 'Thandi, 35 ans',
      role: 'Habitante du Cap, crise de 2018 (témoignage fictif)',
    },
    actions: [
      'Réparer une fuite : un robinet qui goutte gaspille jusqu’à 120 L par jour.',
      'Récupérer l’eau de pluie pour l’arrosage.',
      'Privilégier des produits locaux et de saison.',
    ],
  },
]

export const ARCHIVES: Archive[] = [
  // GAÏA
  {
    id: 'grande-muraille-verte',
    room: 'gaia',
    year: 2007,
    title: 'La Grande Muraille Verte',
    status: 'historique',
    place: 'Sahel, de Dakar à Djibouti',
    country: 'Mauritanie',
    continent: 'Afrique',
    lat: 17.5,
    lon: -13.5,
    summary:
      "L'Union africaine lance une initiative panafricaine pour restaurer les terres dégradées à travers 11 pays du Sahel, dont la Mauritanie.",
    problem:
      'La désertification menace la sécurité alimentaire de millions de personnes et pousse à l’exode des populations rurales.',
    discovery:
      "Plutôt qu'un simple mur d'arbres, la Grande Muraille Verte devient une mosaïque de pratiques : régénération naturelle, agroforesterie et gestion communautaire des terres.",
    mechanism: [
      'Régénération naturelle assistée des souches existantes.',
      'Demi-lunes et zaï pour retenir l’eau de pluie.',
      'Pépinières locales gérées par les communautés.',
    ],
    contributors:
      'Union africaine, 11 États sahéliens, agriculteurs, coopératives de femmes et chercheurs de la CNULCD.',
    impact:
      'Des millions d’hectares restaurés et des milliers d’emplois verts créés, même si l’objectif de 100 millions d’hectares d’ici 2030 reste un immense défi.',
    actions: ['Soutenir une coopérative sahélienne.', 'S’informer sur la désertification.'],
    related: ['canopee-sahelienne', 'cadre-kunming-montreal', 'oasis-atmospheriques'],
    sources: [
      { label: 'CNULCD — Great Green Wall Initiative', url: 'https://www.unccd.int/our-work/ggwi' },
    ],
  },
  {
    id: 'cadre-kunming-montreal',
    room: 'gaia',
    year: 2022,
    title: 'Le cadre mondial de Kunming-Montréal',
    status: 'historique',
    place: 'Montréal, COP15',
    country: 'Canada',
    continent: 'Amériques',
    lat: 45.5,
    lon: -73.57,
    summary:
      '196 pays adoptent un accord historique visant à protéger 30 % des terres et des océans de la planète d’ici 2030.',
    problem:
      'Environ un million d’espèces sont menacées d’extinction selon l’IPBES (2019).',
    discovery:
      'Un cadre commun, avec 23 cibles mesurables, dont le fameux objectif « 30x30 ».',
    mechanism: [
      'Aires protégées et conservées sur 30 % de la planète.',
      'Restauration de 30 % des écosystèmes dégradés.',
      'Reconnaissance des droits des peuples autochtones.',
    ],
    contributors: 'Parties à la Convention sur la diversité biologique, peuples autochtones, ONG.',
    impact: 'Pour la première fois, la biodiversité dispose d’une feuille de route chiffrée.',
    actions: ['Participer à un comptage d’oiseaux ou d’insectes.'],
    related: ['grande-muraille-verte', 'canopee-sahelienne'],
    sources: [
      { label: 'CBD — Kunming-Montreal GBF', url: 'https://www.cbd.int/gbf' },
    ],
  },
  {
    id: 'canopee-sahelienne',
    room: 'gaia',
    year: 2041,
    title: 'La Canopée sahélienne',
    status: 'fiction',
    place: 'Corridor Kaédi — Niamey',
    country: 'Mauritanie',
    continent: 'Afrique',
    lat: 16.15,
    lon: -13.5,
    summary:
      'Scénario imaginé : la Grande Muraille Verte devient un corridor écologique continu, suivi par des capteurs citoyens.',
    problem:
      'Les projets de reboisement échouaient souvent faute de suivi : les jeunes arbres mouraient sans que personne ne le sache.',
    discovery:
      'Un réseau de capteurs solaires à bas coût, entretenu par les écoles, signale en temps réel les parcelles en stress hydrique.',
    mechanism: [
      'Capteurs d’humidité open source fabriqués localement.',
      'Alertes SMS envoyées aux familles gardiennes.',
      'Données ouvertes partagées entre pays du Sahel.',
    ],
    contributors: 'Élèves, gardiennes de pépinières, ingénieurs du Sahel (scénario fictif).',
    impact: 'Dans ce futur possible, le taux de survie des plantations passe de 20 % à 80 %.',
    actions: ['Apprendre les bases de l’électronique open source.'],
    related: ['grande-muraille-verte', 'bouclier-citoyen'],
  },
  // ENERGIA
  {
    id: 'accord-de-paris',
    room: 'energia',
    year: 2015,
    title: "L'Accord de Paris",
    status: 'historique',
    place: 'Paris, COP21',
    country: 'France',
    continent: 'Europe',
    lat: 48.86,
    lon: 2.35,
    summary:
      'Les États s’engagent à contenir le réchauffement bien en dessous de 2 °C et à poursuivre les efforts pour le limiter à 1,5 °C.',
    problem:
      'Les émissions de gaz à effet de serre continuaient d’augmenter sans cadre mondial contraignant.',
    discovery:
      'Un accord universel fondé sur des contributions nationales révisées tous les cinq ans.',
    mechanism: [
      'Contributions déterminées au niveau national (CDN).',
      'Bilan mondial tous les cinq ans.',
      'Soutien financier aux pays en développement.',
    ],
    contributors: '195 délégations, diplomates, scientifiques du GIEC, société civile.',
    impact: 'Il a orienté les politiques énergétiques mondiales et accéléré l’essor des renouvelables.',
    actions: ['Calculer votre empreinte carbone.'],
    related: ['ignition-fusion', 'hydrogene-nouakchott', 'odd-2030'],
    sources: [
      { label: 'CCNUCC — Accord de Paris', url: 'https://unfccc.int/fr/a-propos-des-ndcs/l-accord-de-paris' },
    ],
  },
  {
    id: 'ignition-fusion',
    room: 'energia',
    year: 2022,
    title: "L'ignition de la fusion",
    status: 'historique',
    place: 'Livermore, Californie',
    country: 'États-Unis',
    continent: 'Amériques',
    lat: 37.68,
    lon: -121.77,
    summary:
      'Le National Ignition Facility obtient pour la première fois plus d’énergie de fusion que l’énergie laser déposée sur la cible.',
    problem:
      'Depuis des décennies, la fusion nucléaire consommait plus d’énergie qu’elle n’en produisait.',
    discovery:
      'Le 5 décembre 2022, 2,05 MJ de laser produisent 3,15 MJ d’énergie de fusion.',
    mechanism: [
      '192 lasers convergent sur une capsule de deutérium-tritium.',
      'La capsule implose et atteint des conditions proches du cœur des étoiles.',
    ],
    contributors: 'Équipes du Lawrence Livermore National Laboratory.',
    impact:
      'Une preuve scientifique majeure, même si une centrale à fusion commerciale reste un défi de plusieurs décennies.',
    actions: ['Suivre une conférence de vulgarisation scientifique.'],
    related: ['accord-de-paris', 'hydrogene-nouakchott'],
    sources: [
      { label: 'LLNL — Achieving fusion ignition', url: 'https://lasers.llnl.gov/science/achieving-fusion-ignition' },
    ],
  },
  {
    id: 'hydrogene-nouakchott',
    room: 'energia',
    year: 2039,
    title: "Le port d'hydrogène vert de Nouakchott",
    status: 'fiction',
    place: 'Nouakchott',
    country: 'Mauritanie',
    continent: 'Afrique',
    lat: 18.08,
    lon: -15.97,
    summary:
      'Scénario imaginé : le vent et le soleil mauritaniens alimentent un port d’hydrogène vert qui électrifie aussi les villages voisins.',
    problem:
      'Les grands projets énergétiques exportaient l’énergie sans toujours bénéficier aux populations locales.',
    discovery:
      'Un modèle « énergie d’abord locale » : 30 % de la production est réservée aux foyers, écoles et dispensaires.',
    mechanism: [
      'Parcs éoliens et solaires hybrides sur la côte atlantique.',
      'Électrolyse de l’eau de mer dessalée.',
      'Coopératives énergétiques citoyennes.',
    ],
    contributors: 'Ingénieurs mauritaniens, coopératives, universités du Maghreb et du Sahel (fictif).',
    impact: 'Dans ce futur possible, 2 millions de personnes accèdent à une électricité fiable.',
    actions: ['Découvrir les métiers des énergies renouvelables.'],
    related: ['accord-de-paris', 'ignition-fusion', 'oasis-atmospheriques'],
  },
  // VITA
  {
    id: 'crispr',
    room: 'vita',
    year: 2012,
    title: 'Les ciseaux génétiques CRISPR-Cas9',
    status: 'historique',
    place: 'Berkeley & Umeå',
    country: 'États-Unis / Suède',
    continent: 'Monde',
    lat: 37.87,
    lon: -122.26,
    summary:
      'Emmanuelle Charpentier et Jennifer Doudna décrivent un outil capable de modifier l’ADN avec précision.',
    problem: 'Modifier un gène était lent, coûteux et imprécis.',
    discovery:
      'Un mécanisme de défense des bactéries est détourné pour couper l’ADN à un endroit choisi.',
    mechanism: [
      'Un ARN guide repère la séquence cible.',
      'La protéine Cas9 coupe l’ADN.',
      'La cellule répare la coupure, permettant la modification.',
    ],
    contributors: 'Emmanuelle Charpentier, Jennifer Doudna et leurs équipes. Prix Nobel de chimie 2020.',
    impact:
      'En 2023, une première thérapie basée sur CRISPR est approuvée contre la drépanocytose, maladie très présente en Afrique.',
    actions: ['S’informer sur la drépanocytose et le don de sang.'],
    related: ['vaccins-arnm', 'diagnostic-universel'],
    sources: [
      { label: 'Nobel Prize — Chemistry 2020', url: 'https://www.nobelprize.org/prizes/chemistry/2020/summary/' },
    ],
  },
  {
    id: 'vaccins-arnm',
    room: 'vita',
    year: 2020,
    title: 'Les vaccins à ARN messager',
    status: 'historique',
    place: 'Mondial',
    country: 'Allemagne / États-Unis',
    continent: 'Europe',
    lat: 49.99,
    lon: 8.27,
    summary:
      'Moins d’un an après l’apparition du SARS-CoV-2, les premiers vaccins à ARNm sont autorisés.',
    problem: 'Une pandémie mondiale exigeait un vaccin en un temps record.',
    discovery:
      'Des décennies de recherche fondamentale sur l’ARN modifié permettent une conception rapide.',
    mechanism: [
      "L'ARNm transmet aux cellules les instructions pour fabriquer une protéine du virus.",
      'Le système immunitaire apprend à la reconnaître.',
      "L'ARNm se dégrade naturellement.",
    ],
    contributors: 'Katalin Karikó, Drew Weissman (Nobel 2023), et des milliers de soignants et volontaires.',
    impact: 'Des millions de vies sauvées et une nouvelle plateforme pour d’autres maladies.',
    actions: ['Mettre à jour vos vaccinations.'],
    related: ['crispr', 'vaccin-paludisme', 'diagnostic-universel'],
    sources: [
      { label: 'Nobel Prize — Medicine 2023', url: 'https://www.nobelprize.org/prizes/medicine/2023/summary/' },
    ],
  },
  {
    id: 'vaccin-paludisme',
    room: 'vita',
    year: 2021,
    title: 'Le premier vaccin contre le paludisme',
    status: 'historique',
    place: 'Ghana, Kenya, Malawi',
    country: 'Kenya',
    continent: 'Afrique',
    lat: -0.1,
    lon: 34.75,
    summary:
      "L'OMS recommande le vaccin RTS,S pour les enfants vivant dans les régions à transmission modérée à élevée.",
    problem:
      'Le paludisme tue plus de 400 000 personnes par an, majoritairement des enfants africains.',
    discovery: 'Après des décennies d’essais, un vaccin montre une réduction significative des formes graves.',
    mechanism: ['Quatre doses administrées dès 5 mois.', 'Combiné aux moustiquaires et traitements.'],
    contributors: 'Chercheurs, agents de santé communautaires et familles du Ghana, du Kenya et du Malawi.',
    impact: 'Un tournant pour la santé infantile en Afrique, suivi par le vaccin R21 en 2023.',
    actions: ['Soutenir une ONG de santé communautaire.'],
    related: ['vaccins-arnm', 'diagnostic-universel'],
    sources: [
      { label: "OMS — Recommandation RTS,S (2021)", url: 'https://www.who.int/fr/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk' },
    ],
  },
  {
    id: 'diagnostic-universel',
    room: 'vita',
    year: 2044,
    title: 'Le diagnostic universel de poche',
    status: 'fiction',
    place: 'Dakar & Lyon',
    country: 'Sénégal',
    continent: 'Afrique',
    lat: 14.7,
    lon: -17.45,
    summary:
      'Scénario imaginé : une puce en papier détecte 40 maladies à partir d’une goutte de sang, pour moins d’un euro.',
    problem: 'Des millions de personnes vivent à des heures du laboratoire le plus proche.',
    discovery: 'Un laboratoire miniaturisé sur papier, lisible avec la caméra de n’importe quel téléphone.',
    mechanism: [
      'Microfluidique sur papier imprimé.',
      'Lecture colorimétrique par téléphone.',
      'Résultats partagés de façon chiffrée avec un soignant.',
    ],
    contributors: 'Consortium d’universités africaines et européennes (scénario fictif).',
    impact: 'Dans ce futur, le diagnostic devient un droit et non un privilège.',
    actions: ['S’intéresser aux sciences du vivant et aux métiers du soin.'],
    related: ['crispr', 'vaccins-arnm', 'bouclier-citoyen'],
  },
  // NEXUS
  {
    id: 'm-pesa',
    room: 'nexus',
    year: 2007,
    title: 'M-Pesa, la banque dans un SMS',
    status: 'historique',
    place: 'Nairobi',
    country: 'Kenya',
    continent: 'Afrique',
    lat: -1.29,
    lon: 36.82,
    summary:
      'Safaricom lance un service de paiement mobile qui permet d’envoyer de l’argent par simple SMS.',
    problem: 'La majorité des Kényans n’avaient pas accès à un compte bancaire.',
    discovery: 'Utiliser le téléphone mobile basique comme porte-monnaie sécurisé.',
    mechanism: ['Dépôt d’argent chez un agent local.', 'Transfert par SMS avec code PIN.', 'Retrait chez un autre agent.'],
    contributors: 'Safaricom, Vodafone, et des dizaines de milliers d’agents de quartier.',
    impact: 'Une révolution de l’inclusion financière, copiée dans de nombreux pays.',
    actions: ['Apprendre à protéger votre code PIN et vos données bancaires.'],
    related: ['rgpd', 'bouclier-citoyen'],
    sources: [{ label: 'Safaricom — M-PESA', url: 'https://www.safaricom.co.ke/main-mpesa' }],
  },
  {
    id: 'rgpd',
    room: 'nexus',
    year: 2016,
    title: 'Le Règlement général sur la protection des données',
    status: 'historique',
    place: 'Bruxelles',
    country: 'Union européenne',
    continent: 'Europe',
    lat: 50.85,
    lon: 4.35,
    summary:
      "L'Union européenne adopte le RGPD, appliqué à partir de mai 2018, qui renforce les droits des personnes sur leurs données.",
    problem: 'Les données personnelles étaient collectées massivement sans consentement clair.',
    discovery: 'Un cadre juridique qui place la personne au centre : consentement, droit à l’oubli, portabilité.',
    mechanism: ['Consentement explicite.', 'Droit d’accès et d’effacement.', 'Sanctions jusqu’à 4 % du chiffre d’affaires mondial.'],
    contributors: 'Législateurs européens, autorités de protection, militants de la vie privée.',
    impact: 'Il a inspiré de nombreuses lois dans le monde et changé les pratiques du numérique.',
    actions: ['Exercer votre droit d’accès auprès d’un service en ligne.'],
    related: ['m-pesa', 'cryptographie-post-quantique', 'bouclier-citoyen'],
    sources: [{ label: 'CNIL — Le RGPD', url: 'https://www.cnil.fr/fr/reglement-europeen-protection-donnees' }],
  },
  {
    id: 'cryptographie-post-quantique',
    room: 'nexus',
    year: 2024,
    title: 'Les standards de cryptographie post-quantique',
    status: 'historique',
    place: 'Gaithersburg',
    country: 'États-Unis',
    continent: 'Amériques',
    lat: 39.14,
    lon: -77.2,
    summary:
      'Le NIST publie ses premiers standards de chiffrement conçus pour résister aux futurs ordinateurs quantiques.',
    problem: 'Un ordinateur quantique puissant pourrait casser une grande partie du chiffrement actuel.',
    discovery: 'De nouveaux algorithmes fondés sur des problèmes mathématiques réputés difficiles même pour un ordinateur quantique.',
    mechanism: ['FIPS 203 (ML-KEM) pour l’échange de clés.', 'FIPS 204 et 205 pour les signatures numériques.'],
    contributors: 'Cryptographes du monde entier, dont de nombreuses équipes européennes, lors d’un concours ouvert de huit ans.',
    impact: 'Le début d’une migration mondiale pour protéger les secrets d’aujourd’hui contre les machines de demain.',
    actions: ['Mettre à jour régulièrement vos appareils et logiciels.'],
    related: ['rgpd', 'bouclier-citoyen'],
    sources: [{ label: 'NIST — Post-quantum cryptography standards', url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards' }],
  },
  {
    id: 'bouclier-citoyen',
    room: 'nexus',
    year: 2040,
    title: 'Le Bouclier numérique citoyen',
    status: 'fiction',
    place: 'Réseau mondial',
    country: 'Mondial',
    continent: 'Monde',
    lat: 5,
    lon: 10,
    summary:
      "Scénario imaginé : chaque citoyen dispose d'une identité numérique souveraine qu'il contrôle entièrement.",
    problem: 'Usurpations d’identité et fuites de données touchaient des milliards de personnes.',
    discovery: 'Des identités décentralisées : vous ne partagez que la preuve nécessaire, jamais vos données brutes.',
    mechanism: ['Preuves à divulgation nulle de connaissance.', 'Clés stockées sur l’appareil de l’utilisateur.', 'Audits publics et logiciels libres.'],
    contributors: 'Communautés open source, étudiants hackers éthiques, régulateurs (fictif).',
    impact: 'Dans ce futur, prouver son âge ne révèle plus sa date de naissance.',
    actions: ['Participer à un événement comme la Nuit de l’Info.'],
    related: ['rgpd', 'cryptographie-post-quantique', 'm-pesa'],
  },
  // HUMANIA
  {
    id: 'khan-academy',
    room: 'humania',
    year: 2008,
    title: "L'école ouverte en ligne",
    status: 'historique',
    place: 'Mountain View',
    country: 'États-Unis',
    continent: 'Amériques',
    lat: 37.39,
    lon: -122.08,
    summary:
      'Salman Khan fonde la Khan Academy à partir de vidéos créées pour aider sa cousine en mathématiques.',
    problem: 'Un enseignement de qualité restait inaccessible à des millions d’élèves.',
    discovery: 'Des leçons gratuites, courtes et à son rythme, accessibles à tous.',
    mechanism: ['Vidéos courtes.', 'Exercices adaptatifs.', 'Traductions communautaires, dont le français.'],
    contributors: 'Salman Khan, enseignants et traducteurs bénévoles.',
    impact: 'Des dizaines de millions d’apprenants chaque année dans le monde.',
    actions: ['Créer ou traduire une ressource éducative libre.'],
    related: ['odd-2030', 'universite-sahel'],
    sources: [{ label: 'Khan Academy — À propos', url: 'https://www.khanacademy.org/about' }],
  },
  {
    id: 'odd-2030',
    room: 'humania',
    year: 2015,
    title: 'Les 17 Objectifs de développement durable',
    status: 'historique',
    place: 'New York, siège de l’ONU',
    country: 'États-Unis',
    continent: 'Monde',
    lat: 40.75,
    lon: -73.97,
    summary:
      'Les 193 États membres de l’ONU adoptent l’Agenda 2030 : éradiquer la pauvreté, protéger la planète, garantir la prospérité.',
    problem: 'Les défis sociaux et environnementaux étaient traités séparément.',
    discovery: 'Une vision commune où éducation, santé, climat et égalité sont liés.',
    mechanism: ['17 objectifs, 169 cibles.', 'Suivi annuel par indicateurs.'],
    contributors: 'États, société civile, jeunesse du monde entier.',
    impact: 'Un langage commun pour l’action, même si beaucoup de cibles restent hors d’atteinte.',
    actions: ['Choisir un ODD et agir localement.'],
    related: ['accord-de-paris', 'khan-academy', 'droit-eau'],
    sources: [{ label: 'ONU — Objectifs de développement durable', url: 'https://www.un.org/sustainabledevelopment/fr/objectifs-de-developpement-durable/' }],
  },
  {
    id: 'universite-sahel',
    room: 'humania',
    year: 2036,
    title: "L'Université ouverte du Sahel",
    status: 'fiction',
    place: 'Atar, Tombouctou, Agadez',
    country: 'Mauritanie',
    continent: 'Afrique',
    lat: 20.52,
    lon: -13.05,
    summary:
      'Scénario imaginé : une université nomade et numérique, héritière des grandes bibliothèques du désert.',
    problem: 'Les jeunes ruraux devaient quitter leur région pour étudier.',
    discovery: 'Des campus solaires mobiles reliés à des bibliothèques numérisées en arabe, pulaar, soninké, wolof et français.',
    mechanism: ['Campus solaires itinérants.', 'Manuscrits anciens numérisés.', 'Mentorat entre générations.'],
    contributors: 'Enseignants, bibliothécaires de Chinguetti et Tombouctou, étudiants (fictif).',
    impact: 'Dans ce futur, apprendre ne signifie plus partir.',
    actions: ['Proposer une heure de mentorat à un élève plus jeune.'],
    related: ['khan-academy', 'canopee-sahelienne'],
  },
  // AQUA
  {
    id: 'droit-eau',
    room: 'aqua',
    year: 2010,
    title: "L'eau, un droit humain",
    status: 'historique',
    place: 'New York, Assemblée générale',
    country: 'Mondial',
    continent: 'Monde',
    lat: 40.75,
    lon: -73.97,
    summary:
      "Par la résolution 64/292, l'Assemblée générale de l'ONU reconnaît le droit à l'eau potable et à l'assainissement.",
    problem: 'Des centaines de millions de personnes n’avaient pas accès à une eau sûre.',
    discovery: "L'accès à l'eau devient un droit et non une marchandise.",
    mechanism: ['Obligation pour les États de progresser vers l’accès universel.', 'Intégration dans l’ODD 6.'],
    contributors: 'Bolivie (initiatrice), États membres, mouvements citoyens.',
    impact: 'Un levier juridique pour les communautés privées d’eau.',
    actions: ['Réduire votre consommation d’eau quotidienne.'],
    related: ['day-zero', 'oasis-atmospheriques', 'odd-2030'],
    sources: [{ label: 'ONU — Résolution 64/292', url: 'https://www.un.org/waterforlifedecade/human_right_to_water.shtml' }],
  },
  {
    id: 'day-zero',
    room: 'aqua',
    year: 2018,
    title: 'Le Cap évite le « Jour zéro »',
    status: 'historique',
    place: 'Le Cap',
    country: 'Afrique du Sud',
    continent: 'Afrique',
    lat: -33.92,
    lon: 18.42,
    summary:
      'Menacée de couper l’eau courante, la ville du Cap réduit presque de moitié sa consommation grâce à la mobilisation citoyenne.',
    problem: 'Trois années de sécheresse avaient presque vidé les réservoirs de la ville.',
    discovery: 'La sobriété collective : limites de 50 litres par personne et par jour, transparence des données.',
    mechanism: ['Tableaux de bord publics des réservoirs.', 'Tarification progressive.', 'Récupération des eaux grises.'],
    contributors: 'Habitants, municipalité, agriculteurs de la région du Cap-Occidental.',
    impact: 'La preuve qu’une ville entière peut changer ses habitudes en quelques mois.',
    actions: ['Mesurer votre consommation d’eau pendant une semaine.'],
    related: ['droit-eau', 'oasis-atmospheriques'],
    sources: [{ label: 'City of Cape Town — Water', url: 'https://www.capetown.gov.za/Family%20and%20home/residential-utility-services/residential-water-and-sanitation-services' }],
  },
  {
    id: 'oasis-atmospheriques',
    room: 'aqua',
    year: 2043,
    title: 'Les oasis atmosphériques',
    status: 'fiction',
    place: 'Adrar & Tagant',
    country: 'Mauritanie',
    continent: 'Afrique',
    lat: 20.0,
    lon: -11.0,
    summary:
      "Scénario imaginé : des tours solaires récoltent l'humidité de l'air pour irriguer des fermes du désert.",
    problem: "Les nappes phréatiques s'épuisaient et les oasis disparaissaient.",
    discovery: 'Des matériaux poreux capturent la vapeur d’eau la nuit et la libèrent sous le soleil du jour.',
    mechanism: ['Matériaux absorbants inspirés des MOF.', 'Goutte-à-goutte intelligent.', 'Gestion communautaire des quotas.'],
    contributors: 'Agriculteurs des oasis, chimistes, coopératives (fictif).',
    impact: 'Dans ce futur, les palmeraies de l’Adrar reverdissent.',
    actions: ['Découvrir les techniques traditionnelles de gestion de l’eau dans les oasis.'],
    related: ['droit-eau', 'day-zero', 'canopee-sahelienne', 'hydrogene-nouakchott'],
  },
]

export const HUMAN_STORIES = [
  {
    id: 'mariem',
    name: 'Mariem Ould',
    role: 'Institutrice',
    place: 'Atar, Mauritanie',
    year: '2026',
    status: 'fiction' as ArchiveStatus,
    image: '/images/portrait-teacher.png',
    imageAlt: 'Portrait illustratif d’une institutrice dans une salle de classe baignée de lumière dorée',
    quote: "Quand un enfant apprend à lire, c'est tout un village qui gagne des yeux.",
    body:
      "Chaque matin, Mariem traverse quatre kilomètres de sable pour ouvrir l'école. Elle enseigne le français, l'arabe et les sciences à 46 élèves. Elle a installé un petit panneau solaire pour recharger une tablette partagée. Elle ne s'est jamais considérée comme une inventrice. Elle l'est pourtant.",
  },
  {
    id: 'kariko',
    name: 'Katalin Karikó',
    role: 'Biochimiste',
    place: 'Hongrie → États-Unis',
    year: '2023',
    status: 'historique' as ArchiveStatus,
    image: '/images/portrait-scientist.png',
    imageAlt: 'Illustration d’une scientifique dans un laboratoire sombre éclairé d’une lumière cyan',
    quote: 'La persévérance est aussi une technologie.',
    body:
      "Pendant des décennies, ses recherches sur l'ARN messager ont été jugées sans avenir. Rétrogradée, sans financements, elle a continué. Ses travaux avec Drew Weissman ont rendu possibles les vaccins à ARNm et leur ont valu le prix Nobel de médecine en 2023.",
  },
  {
    id: 'kaedi',
    name: 'Les élèves de Kaédi',
    role: 'Club scientifique',
    place: 'Kaédi, Mauritanie',
    year: '2031',
    status: 'fiction' as ArchiveStatus,
    image: '/images/portrait-students.png',
    imageAlt: 'Trois jeunes élèves assemblant une pompe à eau solaire au crépuscule',
    quote: 'On a construit la pompe avec des pièces de vélo. Elle arrose maintenant trois jardins.',
    body:
      "Dans ce récit imaginé, Fatimata, Oumar et Demba fabriquent une pompe solaire à partir de matériaux récupérés. Leur plan, partagé en ligne, sera reproduit dans 300 villages du fleuve Sénégal.",
  },
]

export const TEXT_STORIES = [
  {
    name: 'Wangari Maathai',
    role: 'Fondatrice du Green Belt Movement · Prix Nobel de la paix 2004',
    status: 'historique' as ArchiveStatus,
    text: "Elle a mobilisé des milliers de femmes kényanes pour planter plus de 30 millions d'arbres. Disparue en 2011, son héritage inspire la Grande Muraille Verte.",
  },
  {
    name: 'William Kamkwamba',
    role: 'Inventeur, Malawi',
    status: 'historique' as ArchiveStatus,
    text: "Adolescent, il construit une éolienne avec des pièces de récupération pour alimenter la ferme familiale pendant une famine. Son histoire, publiée en 2009, a fait le tour du monde.",
  },
  {
    name: 'Vous',
    role: 'Explorateur·rice temporel·le · 2026',
    status: 'fiction' as ArchiveStatus,
    text: "La prochaine archive humaine n'est pas encore écrite. Elle commence par une action, même petite, que vous choisirez aujourd'hui.",
  },
]

export const getRoom = (slug: string) => ROOMS.find((r) => r.slug === slug)
export const getArchive = (id: string) => ARCHIVES.find((a) => a.id === id)
export const archivesByRoom = (slug: RoomSlug) => ARCHIVES.filter((a) => a.room === slug)
