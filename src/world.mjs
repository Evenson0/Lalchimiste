/** Original game universe: data only, no third-party text or artwork. */
export const WIDTH = 22;
export const HEIGHT = 13;

export const WORLDS = [
  {
    id: 'collines', name: 'Les Collines claires', chapter: 'I · Le premier signe',
    subtitle: 'Là où commencent les chemins', climate: 'prairie',
    palette: ['#244b45', '#356457', '#88b786', '#e7c892'],
    intro: 'La vallée sent le thym et la terre après la pluie. Le matin semble attendre une décision.',
    tip: 'Rencontre Alma, puis Tomas. Les gens sont indiqués sur la carte.',
    objects: [
      { id: 'alma', x: 6, y: 4, name: 'Alma', icon: '✦', role: 'La cartographe', objective: true },
      { id: 'tomas', x: 16, y: 7, name: 'Tomas', icon: '♞', role: 'Le berger' },
      { id: 'source_collines', x: 4, y: 9, name: 'Source des collines', icon: '◈', role: 'Refuge' },
      { id: 'trace_collines', x: 13, y: 3, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
      { id: 'gate_collines', x: 20, y: 6, name: 'Le sentier du port', icon: '⇢', role: 'Passage', gate: true },
    ],
  },
  {
    id: 'port', name: 'Le Port des Brumes', chapter: 'II · Les routes invisibles',
    subtitle: 'Les voiles portent les choix', climate: 'coast',
    palette: ['#1d4556', '#326c75', '#7ab3b7', '#eecb94'],
    intro: 'Au port, mille histoires se croisent avant de reprendre la mer.',
    tip: 'Échange la laine avec Nessa, puis négocie avec le capitaine.',
    objects: [
      { id: 'nessa', x: 5, y: 5, name: 'Nessa', icon: '◈', role: 'Marchande' },
      { id: 'captain', x: 16, y: 4, name: 'Idris', icon: '⚑', role: 'Capitaine' },
      { id: 'trace_port', x: 10, y: 8, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
      { id: 'gate_port', x: 20, y: 9, name: 'La jetée de départ', icon: '⇢', role: 'Passage', gate: true },
    ],
  },
  {
    id: 'verre', name: 'La Cité de Verre', chapter: 'III · L’art de comprendre',
    subtitle: 'Dans les ateliers des nombres', climate: 'city',
    palette: ['#584c4f', '#937866', '#c5a17c', '#f2d4a1'],
    intro: 'Les ateliers brillent comme de petits soleils enfermés dans du verre.',
    tip: 'Résous l’énigme de Sira pour forger un prisme, puis gagne le désert.',
    objects: [
      { id: 'sira', x: 6, y: 4, name: 'Sira', icon: '◇', role: 'Maîtresse verrière' },
      { id: 'scribe', x: 15, y: 8, name: 'Le scribe', icon: '☷', role: 'Gardien des archives' },
      { id: 'trace_verre', x: 13, y: 3, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
      { id: 'gate_verre', x: 20, y: 6, name: 'La route de sable', icon: '⇢', role: 'Passage', gate: true },
    ],
  },
  {
    id: 'dunes', name: 'La Mer de Sable', chapter: 'IV · Écouter le vent',
    subtitle: 'Chaque pas compte', climate: 'desert',
    palette: ['#76543c', '#b78754', '#e3b979', '#f2d7a4'],
    intro: 'Le soleil rétrécit les ombres. Ici, la hâte est une mauvaise boussole.',
    tip: 'Fais halte au camp si nécessaire et déchiffre la rose des vents.',
    objects: [
      { id: 'wanderer', x: 5, y: 5, name: 'Yunès', icon: '☯', role: 'Voyageur' },
      { id: 'camp', x: 10, y: 10, name: 'Campement', icon: '♨', role: 'Repos et eau' },
      { id: 'wind', x: 17, y: 3, name: 'Rose des vents', icon: '✺', role: 'Énigme' },
      { id: 'trace_dunes', x: 4, y: 9, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
      { id: 'gate_dunes', x: 20, y: 9, name: 'La piste des palmes', icon: '⇢', role: 'Passage', gate: true },
    ],
  },
  {
    id: 'oasis', name: 'L’Oasis d’Aster', chapter: 'V · La mémoire du monde',
    subtitle: 'Le silence prend racine', climate: 'oasis',
    palette: ['#27554a', '#417865', '#88ba80', '#e7ca97'],
    intro: 'Des racines veillent sur une eau plus ancienne que les pistes.',
    tip: 'Observe la suite de symboles du jardin et reproduis-la.',
    objects: [
      { id: 'maia', x: 6, y: 3, name: 'Maïa', icon: '❀', role: 'Jardinière' },
      { id: 'spring', x: 15, y: 9, name: 'Bassin clair', icon: '◈', role: 'Eau et repos' },
      { id: 'trace_oasis', x: 12, y: 4, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
      { id: 'gate_oasis', x: 20, y: 6, name: 'Montée vers les étoiles', icon: '⇢', role: 'Passage', gate: true },
    ],
  },
  {
    id: 'observatoire', name: 'L’Observatoire des Veilles', chapter: 'VI · La carte des étoiles',
    subtitle: 'Les constellations ont une voix', climate: 'night',
    palette: ['#222b52', '#434872', '#8b86ad', '#e9c6a1'],
    intro: 'La nuit agrandit le ciel. Trois miroirs attendent qu’une histoire les éclaire.',
    tip: 'Parle à Lyra et oriente les trois miroirs selon les indices.',
    objects: [
      { id: 'lyra', x: 6, y: 5, name: 'Lyra', icon: '☽', role: 'Astronome' },
      { id: 'mirrors', x: 16, y: 4, name: 'Miroirs du ciel', icon: '☼', role: 'Énigme' },
      { id: 'trace_observatoire', x: 12, y: 9, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
      { id: 'gate_observatoire', x: 20, y: 7, name: 'Seuil du sanctuaire', icon: '⇢', role: 'Passage', gate: true },
    ],
  },
  {
    id: 'sanctuaire', name: 'Le Sanctuaire de l’Aube', chapter: 'VII · La légende intérieure',
    subtitle: 'Le dernier choix n’est pas la fin', climate: 'sanctuary',
    palette: ['#2a3c53', '#4f6c7a', '#9cb9b3', '#f7d8a4'],
    intro: 'Sous un ciel sans frontière, les éclats recueillis dessinent un nouveau chemin.',
    tip: 'Approche l’autel pour choisir ce que signifie ta légende personnelle.',
    objects: [
      { id: 'echo', x: 6, y: 8, name: 'L’Écho', icon: '☯', role: 'Gardien des choix' },
      { id: 'altar', x: 12, y: 4, name: 'Autel de l’aube', icon: '✺', role: 'Dénouement' },
      { id: 'trace_sanctuaire', x: 17, y: 9, name: 'Éclat de lumière', icon: '✧', role: 'Secret', collectible: true },
    ],
  },
];

export const BY_ID = Object.fromEntries(WORLDS.map((w) => [w.id, w]));
export const ORDER = WORLDS.map((w) => w.id);
export const ITEMS = {
  laine: { title: 'Toison argentée', symbol: '♞', description: 'Un petit héritage du troupeau, utile pour négocier un passage.' },
  boussole: { title: 'Boussole ancienne', symbol: '✧', description: 'Elle indique une direction, jamais une certitude.' },
  prisme: { title: 'Prisme de verre', symbol: '◇', description: 'Sépare la lumière en chemins possibles.' },
  vent: { title: 'Rose du vent', symbol: '✺', description: 'La patience a rendu sa direction au voyage.' },
  graine: { title: 'Graine de mémoire', symbol: '❀', description: 'Les souvenirs prennent racine lorsqu’on les partage.' },
  carte: { title: 'Carte des étoiles', symbol: '☽', description: 'Les constellations pointent vers le sanctuaire.' },
};

export const PUZZLES = {
  verre: {
    name: 'La suite du verrier', label: 'Les nombres croissent par addition des deux précédents : 2, 3, 5, 8, 13, … Quel est le suivant ?',
    options: [{ id: '18', text: '18' }, { id: '20', text: '20' }, { id: '21', text: '21' }, { id: '26', text: '26' }],
    hint: '5 = 2 + 3 ; 8 = 3 + 5 ; 13 = 5 + 8.', answer: '21',
  },
  vent: {
    name: 'La rose des vents',
    label: 'La caravane a tourné successivement vers le Nord, l’Est, puis le Sud. À chaque étape elle tourne d’un quart de tour dans le même sens. Quelle direction suit ?',
    options: [{ id: 'nord', text: 'Nord' }, { id: 'ouest', text: 'Ouest' }, { id: 'est', text: 'Est' }, { id: 'sud', text: 'Sud' }],
    hint: 'Une rotation régulière : N → E → S → …', answer: 'ouest',
  },
  memoire: {
    name: 'Le jardin des symboles',
    label: 'Mémorise les quatre signes qui apparaissent, puis touche-les dans le même ordre.',
    sequence: [2, 0, 3, 1], symbols: ['☀', '❀', '☾', '✦'],
    hint: 'Tu peux revoir la séquence. Il n’y a aucune limite de tentatives.',
  },
  miroirs: {
    name: 'Les trois miroirs',
    label: 'Oriente les trois miroirs. La première lueur vient de l’Est, la seconde de l’Ouest, la troisième du Sud.',
    targets: [1, 3, 2], directions: ['Nord', 'Est', 'Sud', 'Ouest'],
    hint: 'Les directions sont numérotées dans le sens horaire : Nord, Est, Sud, Ouest.',
  },
};

export const ACHIEVEMENTS = [
  { id: 'departure', symbol: '⌁', title: 'Premier pas', description: 'Quitter les collines.' },
  { id: 'trade', symbol: '◈', title: 'Le prix des routes', description: 'Conclure un échange au port.' },
  { id: 'wisdom', symbol: '◇', title: 'Lumière décomposée', description: 'Résoudre l’énigme du verrier.' },
  { id: 'mercy', symbol: '♥', title: 'Générosité', description: 'Aider un voyageur dans le désert.' },
  { id: 'memory', symbol: '❀', title: 'Mémoire vive', description: 'Résoudre l’énigme de l’oasis.' },
  { id: 'constellation', symbol: '☽', title: 'Lecteur d’étoiles', description: 'Aligner les trois miroirs.' },
  { id: 'collector', symbol: '✧', title: 'Passeur de lumières', description: 'Trouver les sept éclats cachés.' },
  { id: 'legend', symbol: '✺', title: 'Légende accomplie', description: 'Terminer l’aventure.' },
];

export function sceneObject(zone, id) {
  return BY_ID[zone]?.objects.find((o) => o.id === id) || null;
}

export function secretCount(state) {
  return ORDER.filter((id) => state.flags['trace_' + id]).length;
}
