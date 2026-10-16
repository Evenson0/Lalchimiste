import { BY_ID, ORDER, WIDTH, HEIGHT, PUZZLES, ACHIEVEMENTS, ITEMS, sceneObject, secretCount } from './world.mjs';

export const SAVE_VERSION = 1;
const MAX_ENERGY = 10;
const MAX_WATER = 8;
const clamped = (x, min, max) => Math.max(min, Math.min(max, x));

export function createInitialState() {
  return {
    version: SAVE_VERSION, zone: 'collines', x: 11, y: 10,
    flags: {}, inventory: {}, unlocked: ['collines'],
    gold: 2, water: 6, energy: 9, steps: 0, desertSteps: 0,
    stats: { courage: 0, ecoute: 0, bonte: 0 },
    journal: [
      { zone: 'collines', text: 'Un rêve étrange conduit Santiago à écouter les signes du monde.' },
    ],
    achievements: [], finale: null, hintsUsed: 0,
  };
}

export function validateSave(value) {
  if (!value || typeof value !== 'object' || value.version !== SAVE_VERSION) return null;
  if (!BY_ID[value.zone] || !Number.isInteger(value.x) || !Number.isInteger(value.y)) return null;
  if (value.x < 0 || value.x >= WIDTH || value.y < 0 || value.y >= HEIGHT) return null;
  if (!Array.isArray(value.unlocked) || !value.unlocked.includes(value.zone)) return null;
  if (!value.unlocked.every((z) => BY_ID[z])) return null;
  if (!value.flags || typeof value.flags !== 'object' || Array.isArray(value.flags)) return null;
  if (!value.inventory || typeof value.inventory !== 'object' || Array.isArray(value.inventory)) return null;
  if (!Object.keys(value.inventory).every((k) => k in ITEMS && Number.isInteger(value.inventory[k]) && value.inventory[k] >= 0 && value.inventory[k] <= 99)) return null;
  if (!Object.entries(value.flags).every(([, v]) => v === true || v === false)) return null;
  if (!Number.isInteger(value.gold) || value.gold < 0 || value.gold > 9999) return null;
  if (!Number.isInteger(value.energy) || value.energy < 0 || value.energy > MAX_ENERGY) return null;
  if (!Number.isInteger(value.water) || value.water < 0 || value.water > MAX_WATER) return null;
  if (!Number.isInteger(value.steps) || value.steps < 0 || value.steps > 10000000) return null;
  if (!Number.isInteger(value.desertSteps) || value.desertSteps < 0 || value.desertSteps > value.steps) return null;
  if (!value.stats || !['courage','ecoute','bonte'].every((k) => Number.isInteger(value.stats[k]) && value.stats[k] >= 0 && value.stats[k] < 100)) return null;
  if (!Array.isArray(value.journal) || !Array.isArray(value.achievements)) return null;
  if (!value.achievements.every((id) => ACHIEVEMENTS.some((a) => a.id === id))) return null;
  return {
    ...createInitialState(), ...value,
    unlocked: Array.from(new Set(value.unlocked)),
    journal: value.journal.slice(-40).map((item) => ({ zone: String(item.zone || ''), text: String(item.text || '').slice(0, 500) })),
    achievements: Array.from(new Set(value.achievements)),
  };
}

function message(title, ...paragraphs) { return { type: 'story', title, paragraphs }; }
function options(title, paragraphs, values) { return { type: 'choices', title, paragraphs, options: values }; }
function puzzle(id) { return { type: 'puzzle', id, ...PUZZLES[id] }; }
function addLog(s, text) {
  if (s.journal.at(-1)?.text !== text) s.journal.push({ zone: s.zone, text });
  s.journal = s.journal.slice(-40);
}
function gainItem(s, id) { s.inventory[id] = (s.inventory[id] || 0) + 1; }
function unlock(s, id) { if (!s.unlocked.includes(id)) s.unlocked.push(id); }
function score(s, field) { s.stats[field] = clamped(s.stats[field] + 1, 0, 99); }
function finishAchievement(s, id) { if (!s.achievements.includes(id)) s.achievements.push(id); }
function updateAchievements(s) {
  if (s.unlocked.includes('port')) finishAchievement(s, 'departure');
  if (s.flags.trade) finishAchievement(s, 'trade');
  if (s.flags.prisme) finishAchievement(s, 'wisdom');
  if (s.flags.helped) finishAchievement(s, 'mercy');
  if (s.flags.graine) finishAchievement(s, 'memory');
  if (s.flags.carte) finishAchievement(s, 'constellation');
  if (secretCount(s) === 7) finishAchievement(s, 'collector');
  if (s.finale) finishAchievement(s, 'legend');
}
function enter(s, id) {
  if (!s.unlocked.includes(id)) return message('La route est encore fermée', 'Une étape de ton voyage reste à accomplir avant d’emprunter ce chemin.');
  s.zone = id;
  s.x = 2;
  s.y = 11;
  if (!s.flags['visited_' + id]) {
    s.flags['visited_' + id] = true;
    addLog(s, BY_ID[id].intro);
  }
  if (id === 'dunes' && !s.flags.desertSupplies) {
    s.flags.desertSupplies = true;
    s.water = MAX_WATER;
  }
  return message(BY_ID[id].name, BY_ID[id].intro);
}
function gate(s, to, needed, missingText) {
  if (!needed) return message('Le chemin attend', missingText);
  unlock(s, to);
  return enter(s, to);
}
function interact(s, id) {
  const obj = sceneObject(s.zone, id);
  if (!obj) return message('Rien ici', 'Cette rencontre n’existe pas dans ce lieu.');
  if (obj.collectible) {
    if (s.flags[id]) return message('Lueur apaisée', 'Tu as déjà recueilli cette lumière.');
    s.flags[id] = true;
    s.gold += 1;
    score(s, 'ecoute');
    addLog(s, 'Un éclat de lumière découvert : ' + secretCount(s) + ' sur 7.');
    return message('Un éclat caché ✧', 'Un fragment du paysage s’éclaire. Tu gagnes une pièce et un point d’écoute.', 'Trouve les sept éclats pour obtenir le titre de Passeur de lumières.');
  }
  switch (id) {
    case 'alma':
      if (s.flags.appel) return message('Alma · Cartographe', '« Le chemin n’obéit pas à la carte. Écoute ce qui t’interpelle et garde ce qui te relie aux autres. »', 'Tomas se trouve plus à l’est, près du troupeau.');
      return options('Alma · Le premier signe', [
        '« Santiago, tu parles souvent de départ. Un rêve n’est pas un ordre, mais parfois il ouvre une question. Que cherches-tu vraiment ? »',
      ], [
        { id: 'dream_courage', label: 'Je veux oser l’inconnu.', tone: 'courage' },
        { id: 'dream_listen', label: 'Je veux mieux comprendre le monde.', tone: 'ecoute' },
        { id: 'dream_care', label: 'Je veux revenir avec quelque chose à partager.', tone: 'bonte' },
      ]);
    case 'tomas':
      if (!s.flags.appel) return message('Tomas · Berger', '« Avant de partir, prends le temps de parler à Alma. Elle connaît le sentier. »');
      if (s.flags.laine) return message('Tomas · Berger', '« Tu as pris la petite toison. Fais-en bon usage. Le voyage commence avec ce qu’on peut offrir. »');
      s.flags.laine = true;
      gainItem(s, 'laine');
      addLog(s, 'Tomas confie une toison argentée en échange d’une promesse : ne pas oublier les collines.');
      return message('Tomas · Le cadeau du berger', '« Le port est loin, mais les marchands aiment ce que les collines savent produire. Prends cette toison. »', 'Objet reçu : Toison argentée. Le passage vers le port se trouve à l’est.');
    case 'source_collines':
      s.energy = MAX_ENERGY;
      s.water = MAX_WATER;
      return message('Source des collines', 'L’eau fraîche te rend toute ton énergie et remplit ta gourde.');
    case 'gate_collines': return gate(s, 'port', s.flags.appel && s.flags.laine, 'Parle à Alma puis à Tomas avant de quitter les collines.');
    case 'nessa':
      if (s.flags.trade) return message('Nessa · Marchande', '« Un bon échange laisse chacun plus libre. Je te souhaite des routes claires. »');
      if (!s.inventory.laine) return message('Nessa · Marchande', '« J’achèterais volontiers une toison venue des collines, si tu en avais une. »');
      s.inventory.laine -= 1;
      s.gold += 6;
      s.flags.trade = true;
      addLog(s, 'Au port, Nessa échange la toison contre six pièces.');
      return message('Nessa · L’échange', 'Nessa examine la laine au soleil. « Un travail honnête a sa valeur. »', 'Tu reçois six pièces. Le capitaine Idris se trouve près des quais.');
    case 'captain':
      if (s.flags.passage) return message('Idris · Capitaine', '« Le passage est payé. Ma jetée se trouve à l’est, au bout du port. »');
      if (s.gold < 4) return message('Idris · Capitaine', '« Une traversée coûte quatre pièces. Nessa pourrait avoir besoin de ce que tu transportes. »');
      return options('Idris · La traversée', ['« Quatre pièces, et je te conduirai jusqu’à la Cité de Verre. La mer ne promet rien, mais le navire est solide. »'], [
        { id: 'pay', label: 'Payer quatre pièces et embarquer.' },
        { id: 'wait', label: 'Revenir plus tard.' },
      ]);
    case 'gate_port': return gate(s, 'verre', s.flags.passage, 'Le capitaine Idris doit d’abord accepter de t’emmener.');
    case 'sira':
      if (s.flags.prisme) return message('Sira · Maîtresse verrière', '« Ton prisme est à toi. La lumière ne se laisse pourtant jamais enfermer très longtemps. »');
      return puzzle('verre');
    case 'scribe':
      return message('Le scribe · Archives', '« Les nombres ne sont pas seulement des comptes. Certains racontent comment une chose naît de deux autres. »', 'Dans la suite de Sira, chaque nombre est la somme des deux précédents.');
    case 'gate_verre': return gate(s, 'dunes', s.flags.prisme, 'Le désert brouille les pistes. Trouve Sira pour fabriquer un prisme de lumière.');
    case 'wanderer':
      if (s.flags.helped) return message('Yunès · Voyageur', '« Dans le désert, on mesure la richesse à l’eau que l’on peut partager. Merci encore. »');
      if (s.flags.refusedHelp) return message('Yunès · Voyageur', '« Le camp n’est pas loin. Une halte rend parfois le courage. »');
      return options('Yunès · La gourde', [
        'Un voyageur s’est égaré. Sa voix est sèche : « Je peux me reposer, mais il me manque une gorgée d’eau. »',
        `Ta gourde contient ${s.water} unité${s.water > 1 ? 's' : ''}. Le campement tout proche peut la remplir.`,
      ], [
        { id: 'help', label: 'Partager une unité d’eau.', disabled: s.water < 1 },
        { id: 'dont_help', label: 'L’orienter vers le campement.' },
      ]);
    case 'camp':
      s.water = MAX_WATER;
      s.energy = MAX_ENERGY;
      return message('Le camp des marcheurs', 'Tu te reposes à l’ombre d’une toile. Gourde et énergie sont entièrement restaurées.', 'La rose des vents est au nord-est du désert.');
    case 'wind':
      if (s.flags.vent) return message('Rose des vents', 'Les quatre directions sont à nouveau en harmonie. La piste vers l’oasis est ouverte.');
      return puzzle('vent');
    case 'gate_dunes': return gate(s, 'oasis', s.flags.vent, 'La rose des vents, au nord-est, doit révéler la bonne direction.');
    case 'maia':
      if (s.flags.graine) return message('Maïa · Jardinière', '« Tu as gardé l’ordre des signes. La graine se souviendra de ce jardin. »');
      return puzzle('memoire');
    case 'spring':
      s.water = MAX_WATER;
      s.energy = MAX_ENERGY;
      return message('Le bassin clair', 'Le murmure des palmes t’apaise : ta gourde et ton énergie sont restaurées.');
    case 'gate_oasis': return gate(s, 'observatoire', s.flags.graine, 'Maïa garde la graine de mémoire. Résous son épreuve avant de gravir la montagne.');
    case 'lyra':
      return message('Lyra · Astronome', '« Les astres ne donnent pas de réponses toutes faites. Ils rendent nos questions plus précises. »', 'Pour ouvrir les miroirs : la première lueur vient de l’Est, la seconde de l’Ouest et la troisième du Sud.');
    case 'mirrors':
      if (s.flags.carte) return message('Les miroirs du ciel', 'La carte céleste est complète. Tu peux rejoindre le sanctuaire, à l’est.');
      return puzzle('miroirs');
    case 'gate_observatoire': return gate(s, 'sanctuaire', s.flags.carte, 'Les miroirs doivent d’abord reconstituer la carte des étoiles.');
    case 'echo':
      if (s.finale) return message('L’Écho', '« Une légende personnelle ne s’achève pas quand l’histoire le décide. Elle change de forme. »');
      return message('L’Écho · Dernier gardien', '« Tu as écouté, osé et partagé. Rien n’oblige ta légende à ressembler à celle d’un autre. »', 'L’autel de l’aube t’attend vers le nord-est.');
    case 'altar':
      if (s.finale) return endingEvent(s.finale, s);
      if (!['prisme','vent','graine','carte'].every((x) => s.flags[x])) return message('Autel endormi', 'Il manque encore des fragments essentiels au rituel de l’aube.');
      return options('Le choix de Santiago', [
        'La lumière des quatre reliques traverse le sanctuaire. Une voix sans visage murmure : « Que feras-tu de ce que le chemin t’a appris ? »',
        'Il n’existe aucune mauvaise réponse. Chaque voie clôt l’aventure différemment.',
      ], [
        { id: 'ending_explore', label: 'Continuer d’explorer et guider d’autres voyageurs.' },
        { id: 'ending_build', label: 'Revenir bâtir une école des savoirs.' },
        { id: 'ending_garden', label: 'Cultiver un refuge ouvert à tous.' },
      ]);
    default: return message('Le monde murmure', 'Cet élément reste silencieux.');
  }
}

function endingEvent(path, s) {
  const endings = {
    explore: {
      name: 'Le veilleur des horizons', symbol: '✦',
      paragraphs: [
        'Santiago reprend la route sans chercher à la posséder. Il marche avec d’autres voyageurs, dessinant sur leurs cartes des lieux encore inconnus.',
        'Il comprend qu’une légende personnelle n’est pas une destination, mais la qualité de l’attention que l’on porte au chemin.',
      ],
    },
    build: {
      name: 'L’atelier des possibles', symbol: '◇',
      paragraphs: [
        'Santiago retourne aux collines, où il ouvre un atelier de cartes, de récits et de petits mécanismes pour les enfants du village.',
        'Le savoir qu’il avait cru lointain trouve un foyer : il devient une invitation que chacun peut emporter.',
      ],
    },
    garden: {
      name: 'Le jardin des voyageurs', symbol: '❀',
      paragraphs: [
        'Santiago choisit une terre oubliée près des pistes, y creuse un puits et y plante la graine de mémoire.',
        'Le refuge accueille les inconnus avant de leur demander leur nom. Il devient le point de départ de mille autres légendes.',
      ],
    },
  };
  const e = endings[path];
  return { type: 'ending', ...e, stats: { ...s.stats }, chapters: s.unlocked.length,
    secrets: secretCount(s), steps: s.steps, badges: s.achievements.length };
}

function choose(s, id) {
  switch (id) {
    case 'dream_courage':
    case 'dream_listen':
    case 'dream_care': {
      if (s.flags.appel) return message('Un choix déjà fait', 'Ta première décision appartient désormais à ton histoire.');
      const stat = { dream_courage: 'courage', dream_listen: 'ecoute', dream_care: 'bonte' }[id];
      score(s, stat);
      s.flags.appel = true;
      gainItem(s, 'boussole');
      addLog(s, 'Alma confie une boussole. Santiago a décidé de suivre son propre chemin.');
      return message('Le départ se dessine', 'Alma sourit. « Voilà une réponse qui t’appartient. Cette boussole ne saura pas tout, mais elle te rappellera de te poser les bonnes questions. »', 'Tu reçois une boussole ancienne. Rencontre maintenant Tomas, le berger.');
    }
    case 'pay':
      if (s.flags.passage) return message('Passage confirmé', 'Tu as déjà payé la traversée.');
      if (!s.flags.trade || s.gold < 4) return message('Pièces manquantes', 'Il faut quatre pièces et la confiance gagnée au port pour embarquer.');
      s.gold -= 4;
      s.flags.passage = true;
      score(s, 'courage');
      addLog(s, 'Idris accepte quatre pièces. Le voyage vers la Cité de Verre peut commencer.');
      return message('La traversée est réservée', 'Le capitaine serre ta main. « La jetée est au sud-est. C’est le moment de découvrir de quoi ton choix est fait. »', 'Tu dépenses quatre pièces.');
    case 'wait': return message('Prendre son temps', 'Tu peux revenir voir Idris à tout moment.');
    case 'help':
      if (s.flags.helped || s.flags.refusedHelp || s.zone !== 'dunes') return message('Trop tard', 'Cette rencontre a déjà suivi son cours.');
      if (s.water < 1) return message('Gourde vide', 'Rejoins le campement pour remplir ta gourde.');
      s.water -= 1;
      s.flags.helped = true;
      score(s, 'bonte');
      addLog(s, 'Santiago partage de l’eau avec Yunès, malgré la chaleur.');
      return message('L’eau partagée', 'Yunès boit lentement, puis répond : « Une goutte donnée traverse parfois plus de désert qu’un homme pressé. »', 'Tu gagnes un point de bonté.');
    case 'dont_help':
      if (s.zone !== 'dunes' || s.flags.helped || s.flags.refusedHelp) return message('La rencontre est passée', 'Tu as déjà répondu à ce voyageur.');
      s.flags.refusedHelp = true;
      score(s, 'ecoute');
      addLog(s, 'Santiago indique à Yunès le chemin du campement.');
      return message('Le camp est proche', 'Yunès hoche la tête et prend la direction du refuge. Ce choix t’a permis de préserver ta gourde.');
    case 'ending_explore':
    case 'ending_build':
    case 'ending_garden': {
      if (s.zone !== 'sanctuaire' || !['prisme','vent','graine','carte'].every((x) => s.flags[x])) return message('Le temps n’est pas venu', 'Il reste des étapes avant le choix final.');
      if (!s.finale) {
        s.finale = id.replace('ending_', '');
        addLog(s, 'La légende personnelle de Santiago s’accomplit : ' + ({ explore: 'veilleur des horizons', build: 'atelier des possibles', garden: 'jardin des voyageurs' })[s.finale] + '.');
      }
      return endingEvent(s.finale, s);
    }
    default: return message('Choix inconnu', 'Cette décision n’est pas disponible.');
  }
}

function solve(s, id, answer) {
  if (!(id in PUZZLES)) return message('Énigme inconnue', 'Il n’y a pas d’épreuve portant ce nom.');
  const prereq = { verre: ['verre', 'prisme'], vent: ['dunes', 'vent'], memoire: ['oasis', 'graine'], miroirs: ['observatoire', 'carte'] }[id];
  if (s.zone !== prereq[0]) return message('La porte est ailleurs', 'Tu dois d’abord te rendre dans le lieu de cette énigme.');
  if (s.flags[prereq[1]]) return message('Épreuve accomplie', 'Tu as déjà reçu cette relique.');
  let passed;
  if (id === 'miroirs') passed = Array.isArray(answer) && answer.length === 3 && answer.every((v, i) => Number.isInteger(v) && v === PUZZLES.miroirs.targets[i]);
  else if (id === 'memoire') passed = Array.isArray(answer) && answer.length === 4 && answer.every((v, i) => Number.isInteger(v) && v === PUZZLES.memoire.sequence[i]);
  else passed = typeof answer === 'string' && answer === PUZZLES[id].answer;
  if (!passed) return { type: 'wrong', title: 'Pas encore…', paragraphs: ['Les signes restent silencieux. Essaie une nouvelle combinaison.'], id };
  const map = {
    verre: { flag: 'prisme', item: 'prisme', stat: 'ecoute', title: 'Le prisme façonné', text: 'Sira sourit. « Les nombres disent comment la lumière se construit. » Tu reçois le Prisme de verre. Le désert est accessible depuis la sortie est.' },
    vent: { flag: 'vent', item: 'vent', stat: 'courage', title: 'Le souffle retrouvé', text: 'Le vent se stabilise. Une rose finement gravée apparaît dans la pierre. Tu reçois la Rose du vent et peux rejoindre l’oasis.' },
    memoire: { flag: 'graine', item: 'graine', stat: 'bonte', title: 'La mémoire fleurit', text: 'Les symboles éclairent la paume de Maïa. Tu reçois la Graine de mémoire. La montagne de l’observatoire t’attend à l’est.' },
    miroirs: { flag: 'carte', item: 'carte', stat: 'ecoute', title: 'La carte céleste', text: 'Les trois miroirs s’alignent. Des constellations se reflètent sur le sol. Tu reçois la Carte des étoiles : le sanctuaire peut être atteint.' },
  }[id];
  s.flags[map.flag] = true;
  gainItem(s, map.item);
  score(s, map.stat);
  addLog(s, map.title + ' — ' + map.text);
  return message(map.title, map.text);
}

export function applyAction(previous, action) {
  const validated = validateSave(previous);
  if (!validated) throw new Error('État de jeu invalide.');
  const s = structuredClone(validated);
  const oldAchievements = new Set(s.achievements);
  let event = null;
  switch (action?.type) {
    case 'move': {
      const dx = action.dx, dy = action.dy;
      if (!Number.isInteger(dx) || !Number.isInteger(dy) || Math.abs(dx) + Math.abs(dy) !== 1) break;
      const x = s.x + dx, y = s.y + dy;
      if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) break;
      const obj = BY_ID[s.zone].objects.find((o) => o.x === x && o.y === y && !(o.collectible && s.flags[o.id]));
      if (obj) { event = interact(s, obj.id); break; }
      s.x = x;
      s.y = y;
      s.steps++;
      if (s.zone === 'dunes') {
        s.desertSteps++;
        if (s.desertSteps % 7 === 0) s.water = Math.max(0, s.water - 1);
        if (s.desertSteps % 17 === 0) s.energy = Math.max(0, s.energy - 1);
        if (s.water === 0) s.energy = Math.max(0, s.energy - 1);
        if (s.energy === 0) {
          s.x = 10;
          s.y = 9;
          s.energy = 7;
          s.water = 5;
          addLog(s, 'Épuisé par le désert, Santiago a retrouvé le campement grâce aux voyageurs.');
          event = message('Un refuge inespéré', 'La chaleur t’a épuisé. Des voyageurs t’ont conduit au campement où tu reprends des forces.', 'Le voyage continue, sans pénalité irréversible.');
        }
      }
      break;
    }
    case 'interact': event = interact(s, action.target); break;
    case 'choose': event = choose(s, action.id); break;
    case 'solve': event = solve(s, action.id, action.answer); break;
    case 'travel':
      event = s.unlocked.includes(action.zone) ? enter(s, action.zone) : message('Région verrouillée', 'Cette région doit d’abord être découverte depuis le sentier principal.');
      break;
    case 'hint':
      s.hintsUsed = clamped(s.hintsUsed + 1, 0, 9999);
      event = message('Un indice', getObjective(s).detail);
      break;
    default: break;
  }
  updateAchievements(s);
  const badges = s.achievements.filter((id) => !oldAchievements.has(id));
  return { state: s, event, badges };
}

export function getObjective(s) {
  if (s.finale) return { title: 'Légende accomplie', detail: 'Tu peux retrouver les éclats cachés ou rejouer avec un autre choix final.', target: 'altar' };
  const map = {
    collines: !s.flags.appel
      ? ['Parler à Alma', 'Alma se trouve au nord-ouest, près des arbres. Son conseil ouvre le départ.', 'alma']
      : !s.flags.laine
        ? ['Retrouver Tomas', 'Tomas se trouve à l’est. Il possède quelque chose qui aidera au port.', 'tomas']
        : ['Quitter les collines', 'Le sentier du port se trouve sur le bord est de la carte.', 'gate_collines'],
    port: !s.flags.trade
      ? ['Échanger la toison', 'Nessa, la marchande à l’ouest du port, échange la laine contre des pièces.', 'nessa']
      : !s.flags.passage
        ? ['Négocier une traversée', 'Idris, au nord-est du port, demande quatre pièces pour voyager.', 'captain']
        : ['Embarquer', 'Rejoins la jetée au sud-est pour partir.', 'gate_port'],
    verre: !s.flags.prisme
      ? ['Forger un prisme', 'Retrouve Sira au nord-ouest. Un scribe au sud-est connaît un indice.', 'sira']
      : ['Rejoindre le désert', 'La route du désert part vers l’est de la cité.', 'gate_verre'],
    dunes: !s.flags.vent
      ? ['Décoder la rose des vents', 'Va au nord-est, ou repose-toi au camp au sud avant l’épreuve.', 'wind']
      : ['Trouver l’oasis', 'Le sentier vers l’oasis se trouve au sud-est.', 'gate_dunes'],
    oasis: !s.flags.graine
      ? ['Mémoriser les signes', 'Maïa est au nord-ouest. Observe puis reproduis la suite des quatre signes.', 'maia']
      : ['Gravir la montagne', 'Le sentier vers l’observatoire est à l’est.', 'gate_oasis'],
    observatoire: !s.flags.carte
      ? ['Aligner les miroirs', 'Parle à Lyra à l’ouest ou examine les miroirs au nord-est : Est, Ouest, Sud.', 'mirrors']
      : ['Atteindre le sanctuaire', 'Le seuil final se trouve à l’est.', 'gate_observatoire'],
    sanctuaire: ['Choisir sa légende', 'Le dernier choix se fait devant l’autel, dans la partie nord du sanctuaire.', 'altar'],
  };
  const [title, detail, target] = map[s.zone];
  return { title, detail, target };
}

export function getProgress(s) {
  const flags = ['appel', 'laine', 'trade', 'passage', 'prisme', 'vent', 'graine', 'carte'];
  return Math.round((flags.filter((flag) => s.flags[flag]).length + Number(Boolean(s.finale))) / (flags.length + 1) * 100);
}

export function nearestObject(s) {
  const objects = BY_ID[s.zone].objects.filter((o) => !(o.collectible && s.flags[o.id]));
  return [...objects].sort((a, b) => (Math.abs(a.x - s.x) + Math.abs(a.y - s.y)) - (Math.abs(b.x - s.x) + Math.abs(b.y - s.y)))[0] || null;
}

export function getNearby(s, max = 4) {
  return [...BY_ID[s.zone].objects]
    .filter((o) => !(o.collectible && s.flags[o.id]))
    .sort((a, b) => (Math.abs(a.x - s.x) + Math.abs(a.y - s.y)) - (Math.abs(b.x - s.x) + Math.abs(b.y - s.y)))
    .slice(0, max)
    .map((o) => ({ ...o, distance: Math.abs(o.x - s.x) + Math.abs(o.y - s.y) }));
}

export function getInventory(s) {
  return Object.entries(s.inventory).filter(([, amount]) => amount > 0).map(([id, amount]) => ({ id, amount, ...ITEMS[id] }));
}

export function isUnlocked(s, zone) { return s.unlocked.includes(zone); }
