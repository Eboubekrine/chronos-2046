/**
 * Scénarios fictifs explorables en 3D : un par archive de statut « fiction » (docs/03 CHR-03).
 * Données pures, sans three.js : le lanceur et le texte de secours (WebGL absent) les lisent sans charger la 3D.
 * Chaque point d'intérêt reprend un élément du « mécanisme » de l'archive ; il s'agit toujours d'une
 * illustration d'un futur imaginé, jamais d'une prévision.
 */
export type SceneKind = 'canopy' | 'hydrogen' | 'diagnostic' | 'shield' | 'university' | 'oasis'

export type Vec3 = readonly [number, number, number]

export type ScenarioHotspot = {
  id: string
  title: string
  /** Explication courte, formulée comme scénario (« dans ce futur imaginé… »). */
  text: string
  /** Position du repère dans la scène (unités de scène, ≈ mètres du diorama). */
  position: Vec3
}

export type Scenario3D = {
  archiveId: string
  kind: SceneKind
  /** Description textuelle de la scène (alternative accessible et texte de secours). */
  description: string
  /** Couleur du ciel du diorama. */
  sky: string
  camera: Vec3
  target: Vec3
  hotspots: readonly ScenarioHotspot[]
}

export const SCENARIOS_3D: readonly Scenario3D[] = [
  {
    archiveId: 'canopee-sahelienne',
    kind: 'canopy',
    description:
      'Un paysage de sable traversé par un corridor d’acacias au coucher du soleil. Des capteurs solaires plantés au pied des jeunes arbres, une maison de famille gardienne qui reçoit des alertes, et un réseau de données ouvertes au-dessus du corridor.',
    sky: '#F0A868',
    camera: [7, 4.3, 8.6],
    target: [0, 1.1, -0.3],
    hotspots: [
      {
        id: 'capteurs',
        title: 'Capteurs d’humidité',
        text: 'Dans ce futur imaginé, des capteurs solaires open source, fabriqués localement et entretenus par les écoles, mesurent l’humidité au pied des jeunes arbres. Une parcelle qui manque d’eau s’allume en rouge.',
        position: [-2.2, 1.1, 0.9],
      },
      {
        id: 'alertes',
        title: 'Alertes aux familles gardiennes',
        text: 'Quand un capteur signale un stress hydrique, un SMS prévient la famille gardienne de la parcelle. Aucun smartphone n’est nécessaire : un téléphone simple suffit.',
        position: [2.6, 2.4, -1.2],
      },
      {
        id: 'donnees',
        title: 'Données ouvertes du Sahel',
        text: 'Les mesures sont partagées entre les pays traversés par le corridor. Chacun voit où les plantations survivent et où elles échouent, et peut s’en inspirer.',
        position: [0, 3.4, -3],
      },
    ],
  },
  {
    archiveId: 'hydrogene-nouakchott',
    kind: 'hydrogen',
    description:
      'Une côte atlantique avec des éoliennes à terre et en mer, un champ de panneaux solaires, un ponton, une usine d’électrolyse avec ses réservoirs, et un village voisin dont les maisons sont éclairées.',
    sky: '#DCEBF5',
    camera: [8.2, 4.8, 8.2],
    target: [0.4, 1.2, 0.3],
    hotspots: [
      {
        id: 'production',
        title: 'Vent et soleil hybrides',
        text: 'Dans ce scénario, des parcs éoliens et solaires se complètent sur la côte : le vent produit la nuit, le soleil le jour, et l’ensemble fournit une électricité plus régulière.',
        position: [-2, 3.4, -2.6],
      },
      {
        id: 'electrolyse',
        title: 'Électrolyse de l’eau de mer',
        text: 'L’eau de mer est dessalée puis séparée en hydrogène et en oxygène grâce à l’électricité renouvelable. L’hydrogène est stocké dans les réservoirs du port.',
        position: [1.5, 2.3, 0],
      },
      {
        id: 'cooperative',
        title: 'Énergie d’abord locale',
        text: 'Dans ce futur imaginé, 30 % de la production est réservée aux foyers, écoles et dispensaires voisins, gérés par des coopératives citoyennes. Les maisons du village restent éclairées.',
        position: [3.5, 1.8, 2.5],
      },
    ],
  },
  {
    archiveId: 'diagnostic-universel',
    kind: 'diagnostic',
    description:
      'Une salle de soins où, sur une paillasse, repose une puce en papier traversée de canaux fins, un téléphone qui lit les couleurs de la puce et une soignante qui reçoit le résultat chiffré.',
    sky: '#C5D4E0',
    camera: [6.4, 4.2, 6.8],
    target: [0.4, 0.9, -0.3],
    hotspots: [
      {
        id: 'puce',
        title: 'Microfluidique sur papier',
        text: 'Une goutte de sang suit de fins canaux imprimés sur du papier et rencontre des zones réactives, une par maladie recherchée. Dans ce scénario, la puce coûte moins d’un euro.',
        position: [-0.5, 1.4, 0],
      },
      {
        id: 'lecture',
        title: 'Lecture par téléphone',
        text: 'Chaque zone change de couleur selon le résultat. La caméra d’un téléphone ordinaire compare ces couleurs à une référence : aucun laboratoire n’est nécessaire sur place.',
        position: [2.5, 2.7, 1],
      },
      {
        id: 'partage',
        title: 'Résultat chiffré',
        text: 'Le résultat n’est transmis, chiffré, qu’au soignant choisi par le patient. Dans ce futur, le diagnostic devient un droit et non un privilège.',
        position: [3.2, 2.6, -2.2],
      },
    ],
  },
  {
    archiveId: 'bouclier-citoyen',
    kind: 'shield',
    description:
      'Une place nocturne dominée par un bouclier lumineux au centre d’un réseau de serveurs, un téléphone qui garde une clé, et une sphère protégée par une cage qui prouve une information sans la montrer.',
    sky: '#173A5C',
    camera: [7.4, 4.2, 8],
    target: [0, 1.3, -0.3],
    hotspots: [
      {
        id: 'preuve',
        title: 'Preuve sans révélation',
        text: 'Une preuve à divulgation nulle de connaissance confirme un fait (« j’ai plus de 18 ans ») sans révéler la donnée brute (la date de naissance). La sphère reste dans sa cage : seule la preuve en sort.',
        position: [2.5, 2.6, 1],
      },
      {
        id: 'cle',
        title: 'Clés sur l’appareil',
        text: 'Dans ce scénario, les clés d’identité restent stockées sur l’appareil de la personne. Aucun serveur central ne détient un coffre unique à voler.',
        position: [-3, 1.9, 1.5],
      },
      {
        id: 'audit',
        title: 'Audits publics',
        text: 'Les logiciels sont libres et vérifiés publiquement : n’importe quelle communauté peut lire le code et signaler une faille. La confiance vient de la transparence.',
        position: [0, 2.4, -4.2],
      },
    ],
  },
  {
    archiveId: 'universite-sahel',
    kind: 'university',
    description:
      'Des dunes au crépuscule, une bibliothèque ancienne à coupole et minarets entourée de livres numérisés qui flottent, un campus de tentes à toit solaire, et deux personnes de générations différentes qui discutent.',
    sky: '#F2A56E',
    camera: [8, 4.6, 8.4],
    target: [0, 1.2, 0.3],
    hotspots: [
      {
        id: 'campus',
        title: 'Campus solaire itinérant',
        text: 'Dans ce futur imaginé, des campus mobiles alimentés par le soleil rejoignent les jeunes là où ils vivent. Le campus se déplace, pas l’étudiant.',
        position: [2.5, 2.6, 1.5],
      },
      {
        id: 'manuscrits',
        title: 'Manuscrits numérisés',
        text: 'Les manuscrits anciens, comme ceux de Chinguetti ou de Tombouctou, sont numérisés et accessibles en arabe, pulaar, soninké, wolof et français.',
        position: [-2.5, 3.4, -1.5],
      },
      {
        id: 'mentorat',
        title: 'Mentorat entre générations',
        text: 'Des aînés et des étudiants plus avancés accompagnent les plus jeunes. Le savoir circule dans les deux sens.',
        position: [0.5, 1.9, 2.8],
      },
    ],
  },
  {
    archiveId: 'oasis-atmospheriques',
    kind: 'oasis',
    description:
      'Une tour solaire au milieu des dunes, un bassin et une palmeraie irriguée goutte à goutte, et un puits communautaire dont la jauge indique les quotas d’eau.',
    sky: '#F0B890',
    camera: [8.6, 5.2, 8.8],
    target: [-0.3, 1.8, 0.3],
    hotspots: [
      {
        id: 'tour',
        title: 'Tour qui capte l’humidité',
        text: 'Des matériaux poreux, inspirés des structures métallo-organiques, captent la vapeur d’eau de l’air la nuit et la libèrent sous la chaleur du jour grâce à l’énergie solaire.',
        position: [-1.5, 5.6, -1],
      },
      {
        id: 'goutte',
        title: 'Goutte-à-goutte intelligent',
        text: 'L’eau récoltée est amenée au pied de chaque palmier, au bon moment et en petite quantité. Rien n’est perdu par évaporation.',
        position: [2, 1.5, 1.5],
      },
      {
        id: 'quotas',
        title: 'Quotas gérés ensemble',
        text: 'Dans ce scénario, la communauté décide ensemble du partage de l’eau. La jauge du puits est visible de tous : la ressource reste équitable et durable.',
        position: [-3.2, 2, 2.5],
      },
    ],
  },
]

export function getScenario3D(archiveId: string): Scenario3D | undefined {
  return SCENARIOS_3D.find((s) => s.archiveId === archiveId)
}
