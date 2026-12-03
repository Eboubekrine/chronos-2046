/**
 * Exposition « Nouakchott 2046 » : deux futurs possibles pour la capitale mauritanienne.
 *
 * Règle éditoriale (docs/10) :
 * - « Constat 2026 » = FAITS uniquement, chacun avec au moins une source réellement consultée
 *   (registre : docs/MAURITANIE-SOURCES.md) ;
 * - les deux vignettes 2046 sont des FICTIONS prospectives, toujours étiquetées, sans chiffre inventé ;
 * - les leviers sont des pistes d'action, ni prévisions ni faits.
 */

export type NkVerification = 'page-lue' | 'extrait'

export type NkSource = {
  label: string
  url: string
  /** Date de consultation (AAAA-MM-JJ). */
  consultedOn: string
  verification: NkVerification
}

export type NkFact = {
  id: string
  text: string
  sources: NkSource[]
}

export type FutureKind = 'preoccupant' | 'resilient'

export type NkFuture = {
  id: string
  kind: FutureKind
  /** Toujours vrai : une vignette 2046 n'est jamais un fait. */
  fiction: true
  title: string
  text: string
}

export type NkTheme = {
  id: string
  /** Numéro d'ordre affiché (01 à 08). */
  number: string
  title: string
  /** Question posée par la salle. */
  question: string
  facts: NkFact[]
  futures: { preoccupant: NkFuture; resilient: NkFuture }
  /** Décisions qui mènent vers le futur résilient (1 ou 2). */
  levers: string[]
}

export const NK_CONSULTED = '2026-12-03'

export const FUTURE_LABEL: Record<FutureKind, string> = {
  preoccupant: 'Futur préoccupant — fiction',
  resilient: 'Futur résilient — fiction',
}

export const FUTURE_SUBTITLE: Record<FutureKind, string> = {
  preoccupant: 'Si rien ne change',
  resilient: 'Si les bonnes décisions sont prises',
}

const src = (label: string, url: string, verification: NkVerification = 'page-lue'): NkSource => ({
  label,
  url,
  consultedOn: NK_CONSULTED,
  verification,
})

/** Sources partagées avec la région Mauritanie de Terre 2046. */
export const NK_SOURCES = {
  wbBlogMer: src(
    'Banque mondiale, blog Voices (2015) : Mauritania’s race against the rising sea',
    'https://blogs.worldbank.org/en/voices/mauritania-s-race-against-rising-sea',
  ),
  wbWacaPid: src(
    'Banque mondiale (janv. 2026) : document d’information du programme WACA, P509153',
    'https://documents1.worldbank.org/curated/en/099012126194019234/pdf/P509153-6a76b42a-6b12-477b-94bc-b3801393ee06.pdf',
  ),
  wbWacaLaunch: src(
    'Banque mondiale, communiqué du 28 avril 2026 : lancement de WACA+ en Mauritanie',
    'https://www.worldbank.org/en/news/press-release/2026/04/30/strengthening-coastal-resilience-and-the-blue-economy-in-west-africa-launch-of-waca-in-mauritania',
  ),
  opecAftout: src(
    'Fonds OPEP pour le développement international : Aftout Es-Saheli Water Supply Project',
    'https://opecfund.org/operations/list/aftout-es-saheli-water-supply-project',
  ),
  afdbAftout: src(
    'Banque africaine de développement, article repris par AllAfrica (avril 2020) : projet Aftout Essahli',
    'https://fr.allafrica.com/stories/202004010873.html',
  ),
  irenaRra: src(
    'IRENA (2015) : Renewables Readiness Assessment, Mauritanie',
    'https://www.irena.org/-/media/Files/IRENA/RRA/Country-Report/IRENA_RRA_Mauritania_EN_2015.pdf',
  ),
  wbElectricite: src(
    'Banque mondiale, Indicateurs du développement dans le monde : accès à l’électricité, Mauritanie (données)',
    'https://api.worldbank.org/v2/country/MRT/indicator/EG.ELC.ACCS.ZS?format=json&mrv=3',
  ),
  wbTransport: src(
    'Banque mondiale (2021) : Mauritania Transport Policy Note',
    'https://documents1.worldbank.org/curated/en/878001625140712976/pdf/Mauritania-Transport-Policy-Note.pdf',
  ),
  euArenddre: src(
    'Délégation de l’Union européenne en Mauritanie : projet ARENDDRE',
    'https://www.eeas.europa.eu/delegations/mauritania/arenddre-support-nouakchott-region-resilient-and-equitable-sustainable-development_en',
  ),
  dataPolicyDechets: src(
    'Ebnou Abdem et al., Data & Policy (Cambridge University Press, 2024) : accès à la gestion des déchets à Nouakchott',
    'https://www.cambridge.org/core/product/D24D39C8D10E1DB63FE8CCB5F67E1E1D',
  ),
  gretKebbe: src(
    'Gret : étude de cas, restructuration de la kebbé d’El Mina à Nouakchott',
    'https://gret.org/wp-content/uploads/2021/12/Experience-Mauritanie_VF.pdf',
  ),
  ansadeRgph: src(
    'ANSADE : dépliant RGPH 2023, résultats prioritaires (copie hébergée par le centre Rachad)',
    'https://centre-rachad.org/wp-content/uploads/2024/10/Depliant-RGPH5_vf.pdf',
  ),
  tanguyInsaniyat: src(
    'P. Tanguy, Insaniyat (CRASC, 2003) : L’urbanisation irrégulière à Nouakchott, 1960-2000',
    'https://insaniyat.crasc.dz/en/article/lurbanisation-irreguliere-a-nouakchott-1960-2000-linstitution-de-la-norme-legal-illegal',
  ),
  wbInternet: src(
    'Banque mondiale, d’après l’UIT : personnes utilisant Internet, Mauritanie (données)',
    'https://api.worldbank.org/v2/country/MRT/indicator/IT.NET.USER.ZS?format=json&mrv=3',
  ),
  wbNumerique: src(
    'Banque mondiale (mars 2025) : Mauritania Digital Economy Country Assessment',
    'https://documents1.worldbank.org/curated/en/099062725084035551/pdf/P502279-04508ee8-cc50-4689-a658-d9aa34c3dd1a.pdf',
  ),
  wbAgriculture: src(
    'Banque mondiale (2019) : document d’information du projet P168847, agriculture et élevage',
    'https://documents1.worldbank.org/curated/en/472511551636875532/pdf/Concept-Project-Information-Document-PID-Integrated-Agriculture-and-Livestock-in-Rainfed-Areas-P168847.pdf',
  ),
  iucnArguin: src(
    'UICN, World Heritage Outlook : Parc national du Banc d’Arguin',
    'https://worldheritageoutlook.iucn.org/node/1036',
  ),
  unescoArguin: src('UNESCO, Centre du patrimoine mondial : Parc national du Banc d’Arguin', 'https://whc.unesco.org/en/list/506/', 'extrait'),
  unescoKsour: src(
    'UNESCO, Centre du patrimoine mondial : anciens ksour de Ouadane, Chinguetti, Tichitt et Oualata',
    'https://whc.unesco.org/en/list/750/',
    'extrait',
  ),
} satisfies Record<string, NkSource>

const S = NK_SOURCES

const future = (themeId: string, kind: FutureKind, title: string, text: string): NkFuture => ({
  id: `${themeId}-${kind}`,
  kind,
  fiction: true,
  title,
  text,
})

export const NK_THEMES: NkTheme[] = [
  {
    id: 'climat',
    number: '01',
    title: 'Adaptation climatique',
    question: 'Comment vivre dans une ville basse, exposée à l’eau qui monte par le sol et tombe du ciel ?',
    facts: [
      {
        id: 'nk-climat-nappe',
        text: 'Selon la Banque mondiale (2015), Nouakchott se situe en grande partie sous le niveau de la mer. La ville est particulièrement exposée à la remontée de la nappe phréatique, aux intrusions d’eau de mer et aux fortes pluies ; des inondations graves, parfois meurtrières, l’ont frappée au cours des dernières décennies.',
        sources: [S.wbBlogMer],
      },
    ],
    futures: {
      preoccupant: future(
        'climat',
        'preoccupant',
        'Des quartiers les pieds dans l’eau',
        'Chaque saison des pluies, des quartiers bas restent inondés pendant des semaines. L’eau salée remonte par les sols, ronge les fondations et isole écoles et dispensaires. Les familles qui le peuvent partent ; les autres s’adaptent seules.',
      ),
      resilient: future(
        'climat',
        'resilient',
        'Des bassins devenus jardins',
        'Les zones basses ont été réaménagées en bassins de rétention plantés, qui deviennent des parcs en saison sèche. Un drainage entretenu par la ville et les quartiers évacue les pluies, et une carte publique des zones inondables guide chaque permis de construire.',
      ),
    },
    levers: [
      'Cartographier les zones inondables et inscrire cette carte dans les règles d’urbanisme.',
      'Financer le drainage pluvial et, surtout, son entretien quartier par quartier.',
    ],
  },
  {
    id: 'littoral',
    number: '02',
    title: 'Protection côtière',
    question: 'Que devient une capitale dont le rempart contre l’océan est un cordon de sable ?',
    facts: [
      {
        id: 'nk-littoral-mer',
        text: 'D’après la Banque mondiale (2026), la hausse du niveau de la mer devrait atteindre 0,3 m d’ici 2050 en Mauritanie ; protéger le cordon dunaire côtier de Nouakchott est jugé essentiel pour préserver la ville des submersions marines.',
        sources: [S.wbWacaPid],
      },
      {
        id: 'nk-littoral-waca',
        text: 'En avril 2026, la Banque mondiale a lancé en Mauritanie le programme WACA+, dont la première phase (Bénin et Mauritanie) est approuvée pour 212 millions de dollars. Il soutient notamment le renforcement du cordon dunaire qui protège Nouakchott des inondations et de la submersion.',
        sources: [S.wbWacaLaunch],
      },
    ],
    futures: {
      preoccupant: future(
        'littoral',
        'preoccupant',
        'La brèche',
        'Le cordon dunaire, affaibli par les prélèvements de sable et les passages, cède lors d’une tempête. L’océan s’engouffre dans les quartiers proches de la côte ; la ville recule sans plan, rue après rue.',
      ),
      resilient: future(
        'littoral',
        'resilient',
        'La dune, bien commun',
        'Le cordon dunaire est protégé comme un équipement public : clôtures brise-vent, plantes fixatrices, prélèvements de sable interdits. Des relevés réguliers suivent le trait de côte et les habitants participent aux chantiers de replantation.',
      ),
    },
    levers: [
      'Interdire et contrôler l’extraction de sable sur le cordon dunaire.',
      'Restaurer la végétation des dunes et suivre le trait de côte dans la durée.',
    ],
  },
  {
    id: 'eau',
    number: '03',
    title: 'Gestion de l’eau',
    question: 'Comment une ville du désert boit-elle, et à quel prix ?',
    facts: [
      {
        id: 'nk-eau-aftout',
        text: 'Le projet Aftout Es-Saheli prélève l’eau du fleuve Sénégal à Aftout, à environ 200 km de Nouakchott, pour alimenter la capitale. Le Fonds OPEP, l’un de ses financeurs, le présente comme achevé.',
        sources: [S.opecAftout],
      },
      {
        id: 'nk-eau-acces',
        text: 'Selon la Banque africaine de développement (2020), près d’un million d’habitants de Nouakchott et de sa banlieue ont désormais accès à l’eau potable grâce à ce projet.',
        sources: [S.afdbAftout],
      },
    ],
    futures: {
      preoccupant: future(
        'eau',
        'preoccupant',
        'L’eau au bidon',
        'La ville dépend d’une seule grande adduction. À chaque panne, des camions-citernes sillonnent les périphéries et le prix de l’eau au bidon s’envole. Les fuites du réseau ne sont jamais réparées.',
      ),
      resilient: future(
        'eau',
        'resilient',
        'Plusieurs sources, un droit',
        'La ville combine l’eau du fleuve, les eaux usées traitées pour arroser les espaces verts et la pluie recueillie sur les toits publics. Les fuites sont repérées et réparées vite ; un tarif social garantit l’eau de base à chaque foyer.',
      ),
    },
    levers: [
      'Réduire les pertes du réseau et diversifier les ressources en eau.',
      'Garantir un tarif social de l’eau pour les ménages des quartiers périphériques.',
    ],
  },
  {
    id: 'energie',
    number: '04',
    title: 'Énergies renouvelables',
    question: 'À qui profitera le soleil et le vent de la côte mauritanienne ?',
    facts: [
      {
        id: 'nk-energie-solaire',
        text: 'Selon l’IRENA (2015), la centrale solaire photovoltaïque Cheikh Zayed (15 MW crête), mise en service à Nouakchott en 2013, fournissait alors 7 % de l’électricité de la capitale. Un parc éolien de 30 MW, financé par l’État et le Fonds arabe pour le développement économique et social, y était en construction depuis 2014.',
        sources: [S.irenaRra],
      },
      {
        id: 'nk-energie-acces',
        text: 'En 2024, 52,2 % de la population mauritanienne avait accès à l’électricité, contre 49 % en 2022 (Banque mondiale).',
        sources: [S.wbElectricite],
      },
    ],
    futures: {
      preoccupant: future(
        'energie',
        'preoccupant',
        'Le courant pour quelques-uns',
        'Les coupures rythment les journées chaudes. Les périphéries s’éclairent encore au groupe électrogène, tandis que l’électricité verte produite sur la côte part à l’export sans profiter aux habitants.',
      ),
      resilient: future(
        'energie',
        'resilient',
        'Le soleil d’abord pour la ville',
        'Toits solaires sur les écoles et les marchés, stockage de quartier, réseau étendu jusqu’aux dernières maisons des périphéries. Les grands projets d’export financent aussi la formation de techniciennes et techniciens locaux.',
      ),
    },
    levers: [
      'Raccorder en priorité les quartiers non desservis, notamment par des mini-réseaux solaires.',
      'Lier les grands projets énergétiques à des retombées locales : emplois, formation, électricité.',
    ],
  },
  {
    id: 'transport',
    number: '05',
    title: 'Transport durable',
    question: 'Comment traverser une ville qui s’étale, quand la plupart des gens marchent ?',
    facts: [
      {
        id: 'nk-transport-taxis',
        text: 'À Nouakchott, les taxis collectifs assurent près de 90 % des déplacements en transport collectif, et plus de la moitié des actifs se rendent au travail à pied (Banque mondiale, 2021).',
        sources: [S.wbTransport],
      },
      {
        id: 'nk-transport-pmud',
        text: 'Le projet ARENDDRE, soutenu par l’Union européenne de 2020 à 2024, a notamment accompagné l’élaboration du plan de mobilité urbaine durable de Nouakchott.',
        sources: [S.euArenddre],
      },
    ],
    futures: {
      preoccupant: future(
        'transport',
        'preoccupant',
        'Des heures pour aller travailler',
        'Les embouteillages grandissent à mesure que la ville s’étale. Marcher sous la chaleur, sans trottoir ni ombre, reste le seul choix de beaucoup ; les quartiers lointains vivent à des heures des emplois.',
      ),
      resilient: future(
        'transport',
        'resilient',
        'La ville à l’ombre',
        'Des lignes de bus rapides relient les périphéries au centre, et les taxis collectifs, organisés, assurent les derniers kilomètres. Rues ombragées, trottoirs continus et pistes cyclables rendent la marche sûre.',
      ),
    },
    levers: [
      'Organiser et relier le transport collectif existant plutôt que le remplacer.',
      'Aménager trottoirs, traversées et ombre pour les piétons, majoritaires.',
    ],
  },
  {
    id: 'dechets',
    number: '06',
    title: 'Gestion des déchets',
    question: 'Où vont les déchets d’une ville qui grandit plus vite que ses services ?',
    facts: [
      {
        id: 'nk-dechets-acces',
        text: 'Selon une étude publiée en 2024 dans la revue Data & Policy, qui s’appuie sur une enquête de la JICA de 2018, 75,6 % des chefs de ménage de Nouakchott n’avaient pas accès aux services de gestion des déchets.',
        sources: [S.dataPolicyDechets],
      },
      {
        id: 'nk-dechets-operateurs',
        text: 'La même étude indique que, depuis juillet 2016, quatre opérateurs privés se partagent la collecte et le transport des déchets de la ville.',
        sources: [S.dataPolicyDechets],
      },
    ],
    futures: {
      preoccupant: future(
        'dechets',
        'preoccupant',
        'La ville sous le plastique',
        'Les sacs plastiques s’accrochent aux clôtures et bouchent les rares canalisations ; les dépôts sauvages brûlent en lisière des quartiers. À chaque inondation, les déchets se répandent dans les rues.',
      ),
      resilient: future(
        'dechets',
        'resilient',
        'Rien ne se perd',
        'Chaque quartier a son point de collecte et ses récupératrices et récupérateurs reconnus, équipés et payés. Le tri à la source alimente des ateliers de recyclage ; les déchets organiques deviennent compost pour les maraîchers.',
      ),
    },
    levers: [
      'Étendre la collecte en priorité aux quartiers aujourd’hui non desservis.',
      'Reconnaître et équiper les récupérateurs informels au sein d’une filière de recyclage.',
    ],
  },
  {
    id: 'urbanisme',
    number: '07',
    title: 'Développement urbain',
    question: 'Une capitale née d’une bourgade peut-elle choisir sa forme ?',
    facts: [
      {
        id: 'nk-urbanisme-origine',
        text: 'Instituée capitale administrative en 1957, Nouakchott ne comptait alors que 500 habitants. À partir des années 1970, la sécheresse et l’exode rural ont entraîné une urbanisation galopante (Gret).',
        sources: [S.gretKebbe],
      },
      {
        id: 'nk-urbanisme-recensement',
        text: 'Au recensement général de 2023, Nouakchott abritait 29,4 % de la population totale de la Mauritanie (ANSADE).',
        sources: [S.ansadeRgph],
      },
      {
        id: 'nk-urbanisme-kebba',
        text: 'Les quartiers irréguliers de Nouakchott sont appelés « kebba », en référence aux dépotoirs proches de la ville, ou « gazra », littéralement « pris de force ». Vers 2000, environ 300 000 personnes y vivaient selon l’estimation citée par P. Tanguy (2003).',
        sources: [S.tanguyInsaniyat],
      },
    ],
    futures: {
      preoccupant: future(
        'urbanisme',
        'preoccupant',
        'L’étalement sans fin',
        'La ville s’étend sur le sable, loin des réseaux d’eau et d’électricité. De nouveaux lotissements sortent de terre en zone inondable ; chaque extension coûte plus cher à desservir.',
      ),
      resilient: future(
        'urbanisme',
        'resilient',
        'La ville des courtes distances',
        'La ville se densifie autour de centres de quartier : école, marché et santé à distance de marche. Les quartiers irréguliers sont régularisés avec leurs habitants, et aucun lotissement n’est ouvert en zone inondable.',
      ),
    },
    levers: [
      'Régulariser et équiper les quartiers existants avant d’en ouvrir de nouveaux.',
      'Associer les habitants à la restructuration de leur quartier.',
    ],
  },
  {
    id: 'numerique',
    number: '08',
    title: 'Inclusion numérique',
    question: 'Une ville connectée l’est-elle pour tout le monde ?',
    facts: [
      {
        id: 'nk-numerique-usage',
        text: 'En 2024, 45,8 % de la population mauritanienne utilisait Internet (Banque mondiale, d’après l’Union internationale des télécommunications).',
        sources: [S.wbInternet],
      },
      {
        id: 'nk-numerique-cable',
        text: 'La Mauritanie dépend du câble sous-marin ACE pour plus de 90 % de son trafic Internet international ; un incident sur ce câble, le 6 juin 2024, a provoqué une coupure quasi totale d’Internet dans le pays (Banque mondiale, 2025).',
        sources: [S.wbNumerique],
      },
    ],
    futures: {
      preoccupant: future(
        'numerique',
        'preoccupant',
        'Une ville coupée en deux',
        'Une partie de la ville vit en ligne, l’autre attend. Les démarches passent au numérique sans guichet de repli ; quand la connexion tombe, écoles, banques et hôpitaux s’arrêtent ensemble.',
      ),
      resilient: future(
        'numerique',
        'resilient',
        'Connectée et accueillante',
        'Des liaisons de secours sécurisent la connexion du pays. Bibliothèques et maisons de quartier prêtent du matériel et forment aux usages ; chaque service public en ligne garde un guichet humain et parle les langues de ses habitants.',
      ),
    },
    levers: [
      'Diversifier les routes Internet internationales du pays.',
      'Former aux usages numériques et garder un accès humain aux services publics.',
    ],
  },
]

export const getNkTheme = (id: string): NkTheme | undefined => NK_THEMES.find((t) => t.id === id)

/** Sources uniques de l'exposition, dans l'ordre d'apparition. */
export function nkAllSources(themes: NkTheme[] = NK_THEMES): NkSource[] {
  const seen = new Map<string, NkSource>()
  for (const t of themes) for (const f of t.facts) for (const s of f.sources) if (!seen.has(s.url)) seen.set(s.url, s)
  return [...seen.values()]
}
