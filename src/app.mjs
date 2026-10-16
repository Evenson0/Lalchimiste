import { BY_ID, WORLDS, ORDER, ITEMS, ACHIEVEMENTS, PUZZLES, WIDTH, HEIGHT, secretCount } from './world.mjs';
import { createInitialState, validateSave, applyAction, getObjective, getProgress, nearestObject, getNearby, getInventory } from './game.mjs';
import { WorldRenderer } from './renderer.mjs';

const SAVE_KEY = 'lalchimiste-aube-v1';
const SOUND_KEY = 'lalchimiste-aube-audio';
const $ = (id) => document.getElementById(id);
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const format = (n) => new Intl.NumberFormat('fr-CA').format(n);
const world = new WorldRenderer($('world-canvas'));
let state = createInitialState();
let selectedTab = 'nearby';
let route = [];
let onArrival = null;
let lastStepAt = 0;
let lastKeyboardAt = 0;
let overlayToken = 0;
let soundEnabled = false;
let audioCtx = null;
let saved = false;
let startFirst = true;
let modalIsOpen = false;

try {
  const content = localStorage.getItem(SAVE_KEY);
  const previous = content ? validateSave(JSON.parse(content)) : null;
  if (previous) { state = previous; saved = true; startFirst = false; }
  soundEnabled = localStorage.getItem(SOUND_KEY) === 'on';
} catch (_) { /* Incognito/security restrictions do not prevent playing. */ }

function store() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); saved = true; }
  catch (_) { /* local storage may be disabled: the session stays playable. */ }
}

function chime(kind = 'step') {
  if (!soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes = kind === 'success' ? [523.25, 659.25, 783.99] : kind === 'wrong' ? [260, 220] : kind === 'move' ? [310] : [440, 550];
    notes.forEach((frequency, index) => {
      const osc = audioCtx.createOscillator(), amp = audioCtx.createGain();
      const begin = now + index * (kind === 'move' ? .001 : .085);
      osc.type = kind === 'wrong' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(frequency, begin);
      amp.gain.setValueAtTime(.0001, begin);
      amp.gain.exponentialRampToValueAtTime(kind === 'move' ? .006 : .035, begin + .012);
      amp.gain.exponentialRampToValueAtTime(.0001, begin + (kind === 'move' ? .065 : .23));
      osc.connect(amp).connect(audioCtx.destination);
      osc.start(begin); osc.stop(begin + (kind === 'move' ? .07 : .25));
    });
  } catch (_) { /* No audio permission is not a gameplay failure. */ }
}

function toast(text, symbol = '✧') {
  const stack = $('toast-stack');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = symbol + '  ' + text;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 4400);
  if (stack.children.length > 4) stack.firstElementChild?.remove();
}

function stopRoute() { route = []; onArrival = null; world.path = []; }

function process(action, opts = {}) {
  try {
    const before = state;
    const result = applyAction(state, action);
    state = result.state;
    if (action.type !== 'move' || state.zone !== before.zone || result.event) stopRoute();
    store();
    update();
    for (const id of result.badges) {
      const badge = ACHIEVEMENTS.find((a) => a.id === id);
      toast('Succès débloqué : ' + badge.title, badge.symbol);
    }
    if (result.event) {
      if (result.event.type === 'wrong' && opts.onWrong) {
        opts.onWrong();
        chime('wrong');
      } else if (!opts.quiet) {
        showEvent(result.event);
        chime(result.event.type === 'wrong' ? 'wrong' : 'success');
      }
    } else if (action.type === 'move') chime('move');
    return result;
  } catch (err) {
    console.error(err);
    toast('Une action n’a pas pu être effectuée. Ta sauvegarde reste disponible.', '!');
    return null;
  }
}

function update() {
  const scene = BY_ID[state.zone];
  const objective = getObjective(state);
  $('chapter-tag').textContent = scene.chapter;
  $('location-title').textContent = scene.name;
  $('location-subtitle').textContent = scene.subtitle.toUpperCase();
  $('map-climate').textContent = scene.chapter;
  $('map-coordinates').textContent = `${state.x.toString().padStart(2, '0')} : ${state.y.toString().padStart(2, '0')}`;
  $('stage-tip').textContent = scene.tip;
  $('energy-number').textContent = `${state.energy} / 10`;
  $('water-number').textContent = `${state.water} / 8`;
  $('gold-number').textContent = format(state.gold);
  $('energy-bar').style.width = state.energy * 10 + '%';
  $('water-bar').style.width = state.water * 12.5 + '%';
  $('quest-title').textContent = objective.title;
  $('quest-detail').textContent = objective.detail;
  $('progress-number').textContent = getProgress(state) + ' %';
  $('progress-bar').style.width = getProgress(state) + '%';
  $('chapter-count').textContent = state.unlocked.length;
  $('stat-courage').textContent = state.stats.courage;
  $('stat-ecoute').textContent = state.stats.ecoute;
  $('stat-bonte').textContent = state.stats.bonte;
  $('journal-quote').textContent = state.journal.at(-1)?.text || 'Le chemin reste ouvert.';
  const available = getNearby(state, 4);
  $('nearby-count').textContent = `${available.length} rencontres`;
  $('interaction-list').innerHTML = available.map((o) => `
    <button type="button" class="interaction-button ${o.id === objective.target ? 'is-goal' : ''}" data-approach="${esc(o.id)}">
      <span class="symbol" aria-hidden="true">${esc(o.icon)}</span>
      <span><strong>${esc(o.name)}</strong><small>${esc(o.role)} · ${o.distance} pas</small></span>
    </button>
  `).join('');
  const near = available.find((o) => o.distance <= 1);
  $('canvas-action').hidden = !near;
  if (near) $('canvas-action').innerHTML = `Appuyer sur <kbd>E</kbd> pour : ${esc(near.name)}`;
  renderTab();
}

function renderTab() {
  const el = $('tab-content');
  const objective = getObjective(state);
  switch (selectedTab) {
    case 'nearby': {
      const objects = BY_ID[state.zone].objects.filter((o) => !(o.collectible && state.flags[o.id]));
      el.innerHTML = `<h2 class="tab-heading">Les rencontres du chemin</h2><p class="tab-description">Choisis un lieu ou un personnage : Santiago s'y rend automatiquement. La rencontre marquée ✦ fait progresser la quête.</p>
        <div class="tab-cards">${objects.map((o) => `<button class="action-tile" type="button" data-approach="${esc(o.id)}"><span class="tile-symbol">${esc(o.icon)}</span><span><strong>${esc(o.name)}${o.id === objective.target ? ' ✦' : ''}</strong><small>${esc(o.role)}</small></span></button>`).join('')}</div>`;
      break;
    }
    case 'map': {
      el.innerHTML = `<h2 class="tab-heading">Atlas des sept régions</h2><p class="tab-description">Choisis une région déjà découverte pour voyager instantanément. Les régions futures restent verrouillées.</p><div class="chapter-list">${WORLDS.map((w, index) => {
        const known = state.unlocked.includes(w.id);
        return `<button type="button" class="chapter-button ${known ? '' : 'locked'} ${w.id === state.zone ? 'current' : ''}" data-travel="${w.id}" ${known ? '' : 'disabled'} aria-label="${known ? 'Voyager vers' : 'Région verrouillée :'} ${esc(w.name)}"><span class="chapter-number">${known ? String(index + 1).padStart(2, '0') : '♧'}</span><span><strong>${known ? esc(w.name) : 'Terre inconnue'}</strong><small>${known ? esc(w.chapter) : 'À découvrir'}</small></span></button>`;
      }).join('')}</div>`;
      break;
    }
    case 'journal':
      el.innerHTML = `<h2 class="tab-heading">Carnet de Santiago</h2><p class="tab-description">${state.journal.length} notes sur tes rencontres, découvertes et décisions.</p><ol class="journal-list">${[...state.journal].reverse().map((e) => `<li><small>${esc(BY_ID[e.zone]?.name || e.zone)}</small>${esc(e.text)}</li>`).join('')}</ol>`;
      break;
    case 'inventory': {
      const items = getInventory(state);
      el.innerHTML = `<h2 class="tab-heading">Le sac du voyageur</h2><p class="tab-description">Les objets s'obtiennent en parlant, échangeant ou résolvant des énigmes.</p>${items.length ? `<div class="inventory-grid">${items.map((item) => `<article class="inventory-card"><span aria-hidden="true">${esc(item.symbol)}</span><strong>${esc(item.title)} ${item.amount > 1 ? '×' + item.amount : ''}</strong><p>${esc(item.description)}</p></article>`).join('')}</div>` : '<div class="empty-message">Le sac est encore vide. Chaque rencontre peut tout changer.</div>'}`;
      break;
    }
    case 'achievements':
      el.innerHTML = `<h2 class="tab-heading">Constellations accomplies</h2><p class="tab-description">${state.achievements.length} / ${ACHIEVEMENTS.length} distinctions obtenues · ${secretCount(state)} / 7 éclats de lumière découverts.</p><div class="badge-list">${ACHIEVEMENTS.map((a) => `<article class="badge-card ${state.achievements.includes(a.id) ? '' : 'locked'}"><i aria-hidden="true">${esc(state.achievements.includes(a.id) ? a.symbol : '✧')}</i><strong>${state.achievements.includes(a.id) ? esc(a.title) : 'Encore secret'}</strong><p>${esc(a.description)}</p></article>`).join('')}</div>`;
      break;
  }
}

function chooseTab(name) {
  if (!['nearby', 'map', 'journal', 'inventory', 'achievements'].includes(name)) return;
  selectedTab = name;
  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.classList.toggle('selected', el.dataset.tab === name);
    el.setAttribute('aria-selected', String(el.dataset.tab === name));
  });
  renderTab();
}

function inside(x, y) { return x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT; }
function distance(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
function routeTo(tile, interactTarget) {
  if (modalIsOpen || !inside(tile.x, tile.y)) return;
  const start = { x: state.x, y: state.y };
  const items = BY_ID[state.zone].objects.filter((o) => !(o.collectible && state.flags[o.id]));
  const forbidden = new Set(items.map((o) => o.x + ',' + o.y));
  const goals = [];
  if (interactTarget) {
    if (distance(start, tile) <= 1) { stopRoute(); process({ type: 'interact', target: interactTarget }); return; }
    for (const [dx, dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      const next = { x: tile.x + dx, y: tile.y + dy };
      if (inside(next.x, next.y) && !forbidden.has(next.x + ',' + next.y)) goals.push(next);
    }
  } else if (!forbidden.has(tile.x + ',' + tile.y)) goals.push(tile);
  else {
    const o = items.find((object) => object.x === tile.x && object.y === tile.y);
    if (o) return routeTo(tile, o.id);
  }
  if (goals.length === 0) return;
  const key = (p) => p.x + ',' + p.y;
  const queue = [start], seen = new Set([key(start)]), previous = new Map();
  let finish = null;
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (goals.some((g) => g.x === p.x && g.y === p.y)) { finish = p; break; }
    for (const [dx, dy] of [[1,0],[0,-1],[0,1],[-1,0]]) {
      const n = { x:p.x+dx,y:p.y+dy };
      if (!inside(n.x,n.y) || forbidden.has(key(n)) || seen.has(key(n))) continue;
      seen.add(key(n)); previous.set(key(n), p); queue.push(n);
    }
  }
  if (!finish) { toast('Le chemin est inaccessible.', '!'); return; }
  const path = [];
  while (key(finish) !== key(start)) {
    path.push(finish);
    finish = previous.get(key(finish));
  }
  path.reverse();
  route = path;
  onArrival = interactTarget || null;
  world.path = route;
  if (route.length === 0 && onArrival) {
    const id = onArrival; stopRoute(); process({ type: 'interact', target: id });
  }
}

function approach(id) {
  const object = BY_ID[state.zone].objects.find((o) => o.id === id && !(o.collectible && state.flags[o.id]));
  if (object) routeTo({ x: object.x, y: object.y }, id);
}

function tick(timestamp) {
  if (!modalIsOpen && route.length && timestamp-lastStepAt>105) {
    const next = route.shift();
    const dx = next.x-state.x,dy=next.y-state.y;
    if (Math.abs(dx)+Math.abs(dy)===1) process({type:'move',dx,dy},{quiet:true});
    lastStepAt=timestamp;
    world.path=route;
    if (!route.length && onArrival) {
      const target=onArrival;stopRoute();
      process({type:'interact',target});
    }
  }
  world.render(state,timestamp);
  requestAnimationFrame(tick);
}

function closeDialog() {
  ++overlayToken;
  $('overlay').hidden = true;
  $('dialog-body').replaceChildren();
  modalIsOpen = false;
  $('world-canvas').focus({ preventScroll: true });
}

function openDialog(kicker, html) {
  stopRoute();
  ++overlayToken;
  modalIsOpen = true;
  $('dialog-kicker').textContent = kicker;
  $('dialog-body').innerHTML = html;
  $('overlay').hidden = false;
  $('dialog-card').focus({ preventScroll: true });
}

function paragraphs(event) {
  return (event.paragraphs || []).map((p) => `<p class="dialog-paragraph">${esc(p)}</p>`).join('');
}

function showEvent(event) {
  if (!event) return;
  if (event.type === 'ending') return showEnding(event);
  if (event.type === 'puzzle') return showPuzzle(event);
  const content = `<h2 id="dialog-title">${esc(event.title)}</h2>${paragraphs(event)}`;
  if (event.type === 'choices') {
    const actions = event.options.map((o) => `<button type="button" class="dialog-option" data-choice="${esc(o.id)}" ${o.disabled ? 'disabled' : ''}>${esc(o.label)}</button>`).join('');
    openDialog('UN CHOIX À FAIRE', content + `<div class="dialog-buttons">${actions}</div>` + '<div class="dialog-footer"><p>Chaque choix appartient à ton histoire.</p></div>');
  } else {
    openDialog(event.type === 'wrong' ? 'UNE AUTRE TENTATIVE' : 'UNE RENCONTRE', content + '<div class="dialog-footer"><p>Le voyage continue.</p><button class="dialog-finish" type="button" data-close>Continuer →</button></div>');
  }
}

function puzzleSolve(id, answer, errorEl) {
  const result = process({type:'solve',id,answer},{onWrong:() => {
    if (errorEl) {errorEl.textContent = 'Ce n’est pas la bonne réponse. Essaie encore.';errorEl.focus?.();}
  }});
  if (result?.event?.type === 'wrong') toast('Une nouvelle tentative est possible.', '✧');
}

function showPuzzle(event) {
  const id = event.id;
  const base = `<h2 id="dialog-title">${esc(event.name)}</h2><p class="dialog-paragraph">${esc(event.label)}</p>`;
  if (id === 'verre' || id === 'vent') {
    const choices = event.options.map((o) => `<button class="dialog-option" type="button" data-answer="${esc(o.id)}">${esc(o.text)}</button>`).join('');
    openDialog('ÉNIGME · RAISONNEMENT', base + `<div class="dialog-buttons">${choices}</div><p class="puzzle-error" id="puzzle-error" tabindex="-1" role="status"></p><button class="text-button" id="puzzle-hint-toggle" type="button">✦ Afficher un indice</button><div id="puzzle-hint" class="puzzle-hint" hidden>${esc(event.hint)}</div>`);
  } else if (id === 'memoire') {
    openDialog('ÉNIGME · MÉMOIRE', base + `<p class="memory-status" id="memory-status" role="status">Observe attentivement les symboles.</p>
      <div class="memory-sequence">${event.symbols.map((o,i) => `<button type="button" class="memory-tile" data-memory="${i}" aria-label="Symbole ${i+1} : ${esc(o)}" disabled>${esc(o)}</button>`).join('')}</div>
      <div class="dialog-buttons"><button class="dialog-option" type="button" id="show-memory">✧ Voir la séquence</button></div><p class="puzzle-error" id="puzzle-error" role="status"></p><p class="puzzle-hint">${esc(event.hint)}</p>`);
    let index = 0;
    let playing = false;
    const token = overlayToken;
    const buttons = () => Array.from(document.querySelectorAll('[data-memory]'));
    const status = $('memory-status');
    const display = $('show-memory');
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    async function flash() {
      if (playing) return;
      playing = true;
      index = 0;
      $('puzzle-error').textContent = '';
      display.disabled = true;
      buttons().forEach((b) => { b.disabled=true; b.classList.remove('flash'); });
      status.textContent = 'Observe l’ordre des quatre signes…';
      await delay(500);
      for (const number of event.sequence) {
        if (overlayToken !== token) return;
        const b = buttons()[number];
        if (!b) return;
        b.classList.add('flash'); chime('step');
        await delay(540);
        if (overlayToken !== token) return;
        b.classList.remove('flash');
        await delay(260);
      }
      if (overlayToken !== token) return;
      playing = false;
      status.textContent = 'À ton tour ! Reproduis les quatre signes dans l’ordre.';
      buttons().forEach((b) => b.disabled = false);
      display.disabled = false;
      display.textContent = '↻ Revoir la séquence';
    }
    display.addEventListener('click',flash);
    buttons().forEach((button) => button.addEventListener('click',() => {
      if (playing || button.disabled || overlayToken !== token) return;
      const answer = Number(button.dataset.memory);
      if (answer === event.sequence[index]) {
        index++;
        chime('step');
        status.textContent = `${index} sur ${event.sequence.length} symboles trouvés`;
        if (index === event.sequence.length) puzzleSolve('memoire',event.sequence,$('puzzle-error'));
      } else {
        index = 0;
        status.textContent = 'La suite s’est effacée. Revois-la pour réessayer.';
        $('puzzle-error').textContent = 'La séquence ne correspond pas. Appuie sur « Revoir la séquence ».';
        buttons().forEach((b) => b.disabled = true);
      }
    }));
    // Use a displayed button before trying; this keeps the animation opt-in and readable.
  } else if (id === 'miroirs') {
    const d = PUZZLES.miroirs.directions;
    const values = [0,0,0];
    openDialog('ÉNIGME · OBSERVATION', base + `<div class="mirror-row">${['Aube','Zénith','Crépuscule'].map((name, index) => `<div class="mirror-control"><strong>${esc(name)}</strong><span id="mirror-arrow-${index}" aria-hidden="true">↑</span><button type="button" data-mirror="${index}" aria-label="Tourner le miroir ${esc(name)}">↻ Tourner</button><small id="mirror-direction-${index}">Nord</small></div>`).join('')}</div><p class="puzzle-error" id="puzzle-error" role="status"></p><div class="dialog-buttons"><button type="button" class="dialog-option" id="verify-mirrors">✦ Aligner les miroirs</button></div><button class="text-button" id="puzzle-hint-toggle" type="button">✦ Afficher un indice</button><div id="puzzle-hint" class="puzzle-hint" hidden>${esc(event.hint)}</div>`);
    document.querySelectorAll('[data-mirror]').forEach((button) => {
      button.addEventListener('click',() => {
        const index=Number(button.dataset.mirror);
        values[index]=(values[index]+1)%4;
        $(`mirror-arrow-${index}`).textContent=['↑','→','↓','←'][values[index]];
        $(`mirror-direction-${index}`).textContent=d[values[index]];
        chime('step');
      });
    });
    $('verify-mirrors').addEventListener('click',() => puzzleSolve('miroirs',values,$('puzzle-error')));
  }
}

function showEnding(event) {
  openDialog('LA LÉGENDE PERSONNELLE', `<div class="ending-emblem" aria-hidden="true">${esc(event.symbol)}</div><h2 id="dialog-title" class="ending-headline">${esc(event.name)}</h2>${paragraphs(event)}<div class="ending-stats"><span>${event.chapters} régions</span><span>${event.secrets}/7 éclats</span><span>${format(event.steps)} pas</span><span>${event.badges}/${ACHIEVEMENTS.length} succès</span></div>
    <p class="dialog-paragraph" style="text-align:center">✧ Fin de l’aventure principale. Tu peux continuer d’explorer le monde, ou recommencer pour découvrir une autre fin.</p><div class="dialog-buttons"><button class="dialog-option" data-close type="button">Poursuivre l’exploration</button><button class="dialog-option" id="ending-restart" type="button">↻ Vivre une nouvelle légende</button></div>`);
  $('ending-restart').addEventListener('click',() => confirmReset());
}

function showHelp() {
  openDialog('COMMENT JOUER', `<h2 id="dialog-title">L’art de voyager</h2><p class="dialog-paragraph">Explore sept régions et accomplis les rencontres et énigmes de chacune pour atteindre le sanctuaire. La quête principale est linéaire, mais tes décisions et découvertes restent libres.</p>
    <div class="dialog-paragraph"><strong>Ordinateur</strong> : flèches, ZQSD ou WASD pour marcher. <kbd>E</kbd> pour interagir à proximité. <kbd>M</kbd> carte, <kbd>J</kbd> journal, <kbd>I</kbd> sac. Clique un personnage pour que Santiago s’en approche automatiquement.</div>
    <div class="dialog-paragraph"><strong>Téléphone</strong> : utilise le pavé tactile sur la carte. Tu peux aussi toucher les personnages ou les boutons « Rencontres ».</div>
    <div class="dialog-paragraph"><strong>Sauvegarde</strong> : chaque action est sauvegardée automatiquement dans ce navigateur, si le stockage local est disponible. Pour reprendre sur un autre appareil, il faut une nouvelle partie.</div>
    <div class="dialog-paragraph"><strong>Désert</strong> : l’eau et l’énergie diminuent. Le camp est toujours accessible pour se reposer, sans risque de perdre définitivement la partie.</div>
    <div class="dialog-footer"><p>Il n’y a ni chronomètre ni mort permanente.</p><button type="button" data-close class="dialog-finish">Compris</button></div>`);
}

function confirmReset() {
  openDialog('NOUVELLE AVENTURE', `<h2 id="dialog-title">Recommencer depuis les collines ?</h2><p class="dialog-paragraph">Cette action remplacera la sauvegarde locale actuelle, y compris les objets, succès et choix de fin. Elle ne peut pas être annulée.</p><div class="dialog-buttons"><button type="button" class="dialog-option" id="confirm-reset">Oui, tout recommencer</button><button type="button" class="dialog-option" data-close>Conserver ma partie</button></div>`);
  $('confirm-reset').addEventListener('click',() => {
    state=createInitialState();stopRoute();store();chooseTab('nearby');update();closeDialog();
    showEvent({type:'story',title:'L’éveil du voyage',paragraphs:[BY_ID.collines.intro,'Il te reste un premier geste à accomplir. Retrouve Alma, au nord-ouest, pour comprendre ce qu’est une légende personnelle.']});
    toast('Nouvelle aventure commencée.', '✧');
  });
}

$('dialog-close').addEventListener('click',closeDialog);
$('overlay').addEventListener('click',(event)=>{if(event.target===$('overlay'))closeDialog();});
$('dialog-body').addEventListener('click',(event)=>{
  const target=event.target.closest('button');
  if (!target) return;
  if (target.hasAttribute('data-close')) {closeDialog();return;}
  if (target.dataset.choice) {const id=target.dataset.choice;closeDialog();process({type:'choose',id});return;}
  if (target.dataset.answer) {const id=target.dataset.answer;const puzzleId=state.zone==='verre'?'verre':'vent';puzzleSolve(puzzleId,id,$('puzzle-error'));return;}
  if (target.id==='puzzle-hint-toggle') {$('puzzle-hint').hidden=false;target.hidden=true;return;}
});

function useKeyboard(event){
  if (event.key === 'Escape' && modalIsOpen) {event.preventDefault();closeDialog();return;}
  if (modalIsOpen || !$('welcome').hidden) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
  const key=event.key.toLowerCase();
  const dirs={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],z:[0,-1],w:[0,-1],q:[-1,0],a:[-1,0],s:[0,1],d:[1,0]};
  if (key in dirs) {
    event.preventDefault();
    const now=performance.now();
    if(now-lastKeyboardAt<80)return;
    lastKeyboardAt=now;
    stopRoute();
    process({type:'move',dx:dirs[key][0],dy:dirs[key][1]},{quiet:false});
  } else if (key==='e'||key===' '){
    event.preventDefault();
    const nearest=nearestObject(state);
    if(nearest&&distance({x:state.x,y:state.y},nearest)<=1)process({type:'interact',target:nearest.id});
    else toast('Approche un personnage ou un lieu pour interagir.');
  } else if (key==='m'){chooseTab('map');}
  else if (key==='j'){chooseTab('journal');}
  else if (key==='i'){chooseTab('inventory');}
}
document.addEventListener('keydown',useKeyboard);

$('world-canvas').addEventListener('pointermove',(event)=>{
  const t=world.pointerTile(event);
  world.hovered=inside(t.x,t.y)?t:null;
});
$('world-canvas').addEventListener('pointerleave',()=>{world.hovered=null;});
$('world-canvas').addEventListener('click',(event)=>{
  if(modalIsOpen || !$('welcome').hidden)return;
  const t=world.pointerTile(event);
  const obj=BY_ID[state.zone].objects.find((o)=>o.x===t.x&&o.y===t.y&&!(o.collectible&&state.flags[o.id]));
  if(obj)approach(obj.id);
  else routeTo(t,null);
  $('world-canvas').focus({preventScroll:true});
});

document.addEventListener('click',(event)=>{
  const approachButton=event.target.closest('[data-approach]');
  if(approachButton){approach(approachButton.dataset.approach);return;}
  const travelButton=event.target.closest('[data-travel]');
  if(travelButton){stopRoute();process({type:'travel',zone:travelButton.dataset.travel});return;}
  const tabButton=event.target.closest('[data-tab]');
  if(tabButton){chooseTab(tabButton.dataset.tab);return;}
  const openTab=event.target.closest('[data-open-tab]');
  if(openTab)chooseTab(openTab.dataset.openTab);
});

document.querySelectorAll('[data-direction]').forEach((button)=>{
  const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const action=()=>{if(modalIsOpen)return;stopRoute();const [dx,dy]=dirs[button.dataset.direction];process({type:'move',dx,dy});};
  button.addEventListener('click',action);
});
$('touch-interact').addEventListener('click',()=>{
  if(modalIsOpen)return;
  const near=nearestObject(state);
  if(near&&distance({x:state.x,y:state.y},near)<=1)process({type:'interact',target:near.id});
  else if(near)approach(near.id);
});
$('hint-button').addEventListener('click',()=>process({type:'hint'}));
$('help-button').addEventListener('click',showHelp);
$('restart-button').addEventListener('click',confirmReset);
$('recenter-button').addEventListener('click',()=>{
  stopRoute(); $('world-canvas').focus({preventScroll:true});
  toast(`Santiago se trouve à ${state.x}, ${state.y} · ${BY_ID[state.zone].name}`,'⌖');
});
function updateSound(){
  $('sound-symbol').textContent=soundEnabled?'♫':'♪';
  $('sound-toggle').setAttribute('aria-label',soundEnabled?'Couper le son':'Activer le son');
  $('sound-toggle').setAttribute('aria-pressed',String(soundEnabled));
}
$('sound-toggle').addEventListener('click',()=>{
  soundEnabled=!soundEnabled;updateSound();
  try{localStorage.setItem(SOUND_KEY,soundEnabled?'on':'off');}catch(_){}
  if(soundEnabled)chime('success');
});

const welcome=$('welcome');
welcome.hidden=false;
$('resume-button').hidden=!saved;
$('resume-button').addEventListener('click',()=>{
  welcome.hidden=true;
  $('world-canvas').focus({preventScroll:true});
  toast('La route reprend ici.', '✧');
});
$('start-button').addEventListener('click',()=>{
  welcome.hidden=true;
  if(saved){state=createInitialState();store();}
  else store();
  chooseTab('nearby');update();
  showEvent({type:'story',title:'L’éveil du voyage',paragraphs:[BY_ID.collines.intro,'Il te reste un premier geste à accomplir. Retrouve Alma, au nord-ouest, pour comprendre ce qu’est une légende personnelle.']});
});

// Focus stays within the active dialog when using Tab.
document.addEventListener('keydown',(e)=>{
  if(e.key!=='Tab'||!modalIsOpen)return;
  const focusable=Array.from($('dialog-card').querySelectorAll('button:not([disabled]),a[href],input:not([disabled])')).filter((element)=>!element.hidden&&element.getClientRects().length);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});

update();
updateSound();
requestAnimationFrame(tick);

// Installable offline experience on HTTPS or localhost; no registration on file://.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {
      /* The game remains functional without offline caching. */
    });
  });
}
