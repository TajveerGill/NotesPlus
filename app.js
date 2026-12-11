// Change this value before sharing the developer preview. A code stored in client-side JavaScript
// is visible in the browser source, so use a server-side check for real access control.
const DEVELOPER_ACCESS_CODE = '55555';
const STORAGE_KEY = 'paper-notes.workspace.v1';

const games = [
  { title: 'Eaglercraft 26.2', category: 'Sandbox', description: 'Build, explore, and create in a block-built world.', src: 'games/eagler26.2.html', preview: 'previews/eagler.webp' },
  { title: 'Eaglercraft 1.8.8', category: 'Sandbox', description: 'Build, explore, and create in a block-built world.', src: 'games/eagler1.8.8.html', preview: 'previews/eagler.webp' },
   { title: 'Eaglercraft 1.12.2', category: 'Sandbox', description: 'Build, explore, and create in a block-built world.', src: 'games/eagler1.12.2.html', preview: 'previews/eagler.webp' },
  { title: 'WorldGuessr', category: 'Puzzle', description: 'Look around, study the clues, and guess the location.', src: 'https://www.worldguessr.com/', preview: 'previews/worldguessr.png' },
  { title: 'CardzMania', category: 'Cards', description: 'Classic card games to play solo or with friends.', src: 'https://www.cardzmania.com/', preview: 'previews/cardzmania.png' },
  { title: 'Geometry Dash Lite', category: 'Arcade', description: 'Jump, fly, and time your way through the levels.', src: 'https://codepen.io/jaxkingofpugs-1/embed/XJXawyr/?theme-id=modal', preview: 'previews/geometrydashlite.webp' },
  { title: 'Google Doodles', category: 'Multi-Play', description: 'Play and explore many different doodles.', src: 'https://doodles.google/', preview: 'previews/google.webp' },
  { title: 'Drive Mad', category: 'Driving', description: 'Drive, flip, and slide through all the levels.', src: 'https://drivemad.pages.dev/', preview: 'previews/drive-mad.jpg' },
  { title: 'Survev.io', category: '.io', description: 'Go solo, or join a squad and be the last team standing.', src: 'https://survev.io', preview: 'previews/survev-io.jpg' },
  { title: 'Flappy Bird', category: 'Arcade', description: 'Flap through all the levels.', src: 'https://flappybird.io', preview: 'previews/flappybird.png' },
  { title: 'Minesweeper', category: 'Puzzle', description: 'Beat the levels, and avoid the mines.', src: 'https://minesweeper.online', preview: 'previews/minesweeper.jpg' },
  { title: 'Slither.io', category: '.io', description: 'Slither around, and stay alive.', src: 'https://slither.io/', preview: 'previews/slither-io.webp' },
  { title: 'Slope', category: 'Endless', description: 'Roll and avoid the obstacles as you get faster.', src: 'https://y8.com/embed/slope', preview: 'previews/slope.jpg' },
  { title: 'Coming Soon', category: '', description: 'A new game is on the way.', src: '', preview: '' },
  { title: 'Coming Soon', category: '', description: 'A new game is on the way.', src: '', preview: '' },
  { title: 'Coming Soon', category: '', description: 'A new game is on the way.', src: '', preview: '' },
  { title: 'Coming Soon', category: '', description: 'A new game is on the way.', src: '', preview: '' },
  { title: 'Coming Soon', category: '', description: 'A new game is on the way.', src: '', preview: '' }
];

function loadWorkspace() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.notes)) {
      // Remove the original demo notes if they were saved by an earlier version of the app.
      const storedNotes = saved.notes
        .filter(note => !['note-1', 'note-2', 'note-3'].includes(note.id))
        .map(note => ({ ...note }));
      const sets = storedNotes
        .filter(note => note.type === 'flashcard-set')
        .map(set => ({
          id: set.id,
          type: 'flashcard-set',
          title: set.title || 'Untitled set',
          cards: Array.isArray(set.cards) ? set.cards.map((card, index) => ({
            id: card.id || `card-${index}-${Date.now()}`,
            question: card.question || '',
            answer: card.answer || ''
          })) : [],
          updatedAt: set.updatedAt || Date.now()
        }));
      const regularNotes = storedNotes.filter(note => note.type !== 'flashcard' && note.type !== 'flashcard-set')
        .map(note => ({ ...note, type: 'note' }));
      const legacyNoteCards = storedNotes.filter(note => note.type === 'flashcard');
      const noteIds = new Set(legacyNoteCards.map(card => card.id));
      const legacyCards = [
        ...legacyNoteCards.map(card => ({ id: card.id, question: card.question || card.title || '', answer: card.answer || '' })),
        ...(Array.isArray(saved.flashcards) ? saved.flashcards
          .filter(card => !card.id || !noteIds.has(card.id))
          .map(card => ({ id: card.id, question: card.question || '', answer: card.answer || '' })) : [])
      ];
      const migratedSet = legacyCards.length ? [{
        id: 'flashcard-set-migrated',
        type: 'flashcard-set',
        title: 'My Flashcards',
        cards: legacyCards.map((card, index) => ({
          id: card.id || `card-migrated-${index}-${Date.now()}`,
          question: card.question,
          answer: card.answer
        })),
        updatedAt: Date.now()
      }] : [];
      const allNotes = [...regularNotes, ...sets, ...migratedSet];
      const selectedWasMigratedCard = legacyCards.some(card => card.id && card.id === saved.selectedNoteId);
      const selectedId = allNotes.some(note => note.id === saved.selectedNoteId)
        ? saved.selectedNoteId
        : (selectedWasMigratedCard && migratedSet.length ? migratedSet[0].id : (allNotes[0]?.id || null));
      return {
        notes: allNotes,
        selectedNoteId: selectedId,
        favoriteGames: Array.isArray(saved.favoriteGames) ? saved.favoriteGames : [],
        settings: { theme: saved.settings?.theme || 'light', format: saved.settings?.format || 'plain' }
      };
    }
  } catch { /* Use a clean workspace if saved data is unavailable. */ }
  return {
    notes: [],
    selectedNoteId: null,
    favoriteGames: [],
    settings: { theme: 'light', format: 'plain' }
  };
}

const workspace = loadWorkspace();
let currentView = 'notes';
let selectedCard = 0;
let cardFlipped = false;
let selectedSetId = null;
let selectedGame = null;
let toastTimer;

const $ = selector => document.querySelector(selector);
const noteList = $('#note-list');
const noteTitle = $('#note-title');
const noteBody = $('#note-body');
const toast = $('#toast');

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    $('#save-status').innerHTML = '<span class="saved-check">✓</span> Saved locally';
  } catch {
    $('#save-status').textContent = 'Could not save in this browser';
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
}

function confirmDeletion(title, message) {
  const dialog = $('#delete-confirm-dialog');
  $('#delete-confirm-title').textContent = title;
  $('#delete-confirm-message').textContent = message;
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true }));
}

function activeNote() {
  return workspace.notes.find(note => note.id === workspace.selectedNoteId) || null;
}

function flashcardSets() {
  return workspace.notes.filter(note => note.type === 'flashcard-set');
}

function activeSet() {
  return flashcardSets().find(set => set.id === selectedSetId) || null;
}

function notePreview(note) {
  const text = note.type === 'flashcard-set'
    ? `${note.cards.length} ${note.cards.length === 1 ? 'card' : 'cards'}${note.cards[0]?.question ? ` · ${note.cards[0].question}` : ''}`
    : note.body;
  return (text || 'No additional text').replace(/\s+/g, ' ').trim().slice(0, 64);
}

function renderNoteList() {
  const query = $('#search-input').value.trim().toLocaleLowerCase();
  const filtered = workspace.notes
    .filter(note => `${note.title} ${note.body || ''} ${(note.cards || []).map(card => `${card.question} ${card.answer}`).join(' ')}`.toLocaleLowerCase().includes(query))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  noteList.replaceChildren();
  filtered.forEach(note => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `note-link${note.id === workspace.selectedNoteId ? ' selected' : ''}`;
    button.innerHTML = note.type === 'flashcard-set'
      ? '<span class="note-link-icon note-icon-flashcard" aria-hidden="true"></span><span class="note-link-copy"><strong></strong><small></small></span>'
      : '<span class="note-link-icon note-icon-notepad" aria-hidden="true"></span><span class="note-link-copy"><strong></strong><small></small></span>';
    button.querySelector('strong').textContent = note.title || 'Untitled note';
    button.querySelector('small').textContent = notePreview(note);
    button.addEventListener('click', () => selectNote(note.id));
    noteList.append(button);
  });
  $('#note-count').textContent = workspace.notes.length;
}

function updateWordCount() {
  const value = noteBody.value;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  $('#word-count').textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${value.length} characters`;
}

function showNote() {
  const note = activeNote();
  const hasNote = Boolean(note);
  $('#empty-notes-state').classList.toggle('hidden', hasNote);
  $('#editor-column').classList.toggle('hidden', !hasNote);
  $('#note-rail').classList.toggle('hidden', !hasNote);
  if (!hasNote) {
    renderNoteList();
    $('#note-count').textContent = workspace.notes.length;
    return;
  }
  $('#note-kind-label').textContent = 'YOUR NOTEBOOK';
  $('#editor-toolbar').classList.remove('hidden');
  noteTitle.value = note.title || '';
  noteBody.value = note.body || '';
  noteTitle.placeholder = 'Untitled note';
  noteTitle.setAttribute('aria-label', 'Note title');
  noteBody.placeholder = workspace.settings.format === 'checklist' ? 'Start a list. Press Enter to add the next task…' : 'Start writing. Your ideas are saved automatically in this browser…';
  noteBody.setAttribute('aria-label', 'Note content');
  $('#delete-note-button').textContent = 'Delete note';
  const date = note?.updatedAt ? new Date(note.updatedAt) : new Date();
  $('#note-date').textContent = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
  $('#delete-note-button').disabled = !note;
  updateWordCount();
  renderNoteList();
}

function selectNote(id) {
  workspace.selectedNoteId = id;
  persist();
  const note = activeNote();
  if (note?.type === 'flashcard-set') {
    selectedSetId = note.id;
    selectedCard = 0;
    cardFlipped = false;
    setView('flashcards');
  } else {
    showNote();
    setView('notes');
  }
  renderNoteList();
  $('#sidebar').classList.remove('mobile-open');
}

function openNotesWorkspace() {
  if (activeNote()?.type !== 'note') {
    workspace.selectedNoteId = workspace.notes.find(note => note.type === 'note')?.id || null;
  }
  showNote();
  setView('notes');
  renderNoteList();
}

function createNote() {
  const note = { id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type: 'note', title: '', body: '', updatedAt: Date.now() };
  workspace.notes.unshift(note);
  workspace.selectedNoteId = note.id;
  persist();
  showNote();
  setView('notes');
  noteTitle.focus();
  $('#sidebar').classList.remove('mobile-open');
}

function setView(view) {
  currentView = view;
  $('#new-item-menu').classList.add('hidden');
  $('#new-note-button').setAttribute('aria-expanded', 'false');
  document.body.classList.toggle('developer-preview', view === 'games');
  document.querySelectorAll('.view').forEach(section => section.classList.add('hidden'));
  $(`#${view}-view`).classList.remove('hidden');
  document.querySelectorAll('.nav-item[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  const names = { notes: 'All notes', flashcards: 'Flashcards', calculators: 'Calculators', settings: 'Settings', games: 'Developer preview' };
  $('#breadcrumb-current').textContent = names[view] || 'Workspace';
  $('#sidebar').classList.remove('mobile-open');
  if (view === 'flashcards') renderFlashcards();
  if (view === 'calculators' && !$('#graph-calculator').classList.contains('hidden')) requestAnimationFrame(drawGraph);
}

function evaluateMath(expression, xValue = 0) {
  const source = String(expression || '').trim();
  if (!source) throw new Error('Enter a math expression.');
  const tokens = [];
  let position = 0;
  const tokenPattern = /^(?:(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[()+\-*/%^,])/i;
  while (position < source.length) {
    if (/\s/.test(source[position])) { position++; continue; }
    const match = source.slice(position).match(tokenPattern);
    if (!match) throw new Error(`Unexpected character “${source[position]}”.`);
    tokens.push(match[0]);
    position += match[0].length;
  }
  let cursor = 0;
  const peek = () => tokens[cursor];
  const take = () => tokens[cursor++];
  const functions = {
    sin: value => Math.sin(value), cos: value => Math.cos(value), tan: value => Math.tan(value),
    asin: value => Math.asin(value), acos: value => Math.acos(value), atan: value => Math.atan(value),
    sqrt: value => Math.sqrt(value), abs: value => Math.abs(value), log: value => Math.log10(value),
    ln: value => Math.log(value), floor: value => Math.floor(value), ceil: value => Math.ceil(value),
    round: value => Math.round(value), exp: value => Math.exp(value)
  };
  function primary() {
    const token = take();
    if (token === '(') {
      const value = addition();
      if (take() !== ')') throw new Error('Add a closing parenthesis.');
      return value;
    }
    if (/^(?:\d|\.)/.test(token || '')) return Number(token);
    const name = String(token || '').toLowerCase();
    if (name === 'x') return xValue;
    if (name === 'pi') return Math.PI;
    if (name === 'e') return Math.E;
    if (Object.prototype.hasOwnProperty.call(functions, name)) {
      if (take() !== '(') throw new Error(`Write ${name}(value).`);
      const argument = addition();
      if (take() !== ')') throw new Error('Add a closing parenthesis.');
      return functions[name](argument);
    }
    throw new Error(`Unknown value “${token}”.`);
  }
  function power() {
    const value = primary();
    if (peek() === '^') { take(); return value ** unary(); }
    return value;
  }
  function unary() {
    if (peek() === '+') { take(); return unary(); }
    if (peek() === '-') { take(); return -unary(); }
    return power();
  }
  function multiplication() {
    let value = unary();
    while (['*', '/', '%'].includes(peek())) {
      const operator = take(), right = unary();
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    return value;
  }
  function addition() {
    let value = multiplication();
    while (peek() === '+' || peek() === '-') {
      const operator = take(), right = multiplication();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }
  const result = addition();
  if (cursor !== tokens.length) throw new Error(`Unexpected “${peek()}”.`);
  if (!Number.isFinite(result)) throw new Error('The result is not a finite number.');
  return result;
}

function formatResult(value) {
  if (Math.abs(value) < 1e-12) value = 0;
  return Number(value.toPrecision(12)).toLocaleString(undefined, { maximumSignificantDigits: 12 });
}

function calculate(inputId, resultId) {
  try { $(`#${resultId}`).textContent = `= ${formatResult(evaluateMath($(`#${inputId}`).value))}`; }
  catch (error) { $(`#${resultId}`).textContent = error.message; }
}

function drawGraph() {
  const canvas = $('#graph-canvas');
  if (!canvas || $('#calculators-view').classList.contains('hidden')) return;
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const xMin = Number($('#graph-xmin').value), xMax = Number($('#graph-xmax').value);
  const yMin = Number($('#graph-ymin').value), yMax = Number($('#graph-ymax').value);
  if (![xMin, xMax, yMin, yMax].every(Number.isFinite) || xMin >= xMax || yMin >= yMax) {
    $('#graph-error').textContent = 'Set valid minimum and maximum values for both axes.';
    return;
  }
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio); canvas.height = Math.round(bounds.height * ratio);
  const ctx = canvas.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const width = bounds.width, height = bounds.height;
  const px = x => (x - xMin) / (xMax - xMin) * width;
  const py = y => (yMax - y) / (yMax - yMin) * height;
  ctx.fillStyle = '#dce5cf'; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#bdc9b0'; ctx.lineWidth = 1;
  for (let i = 0; i <= 20; i++) {
    const gx = i * width / 20, gy = i * height / 20;
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#68745f'; ctx.lineWidth = 1.5; ctx.beginPath();
  if (xMin <= 0 && xMax >= 0) { ctx.moveTo(px(0), 0); ctx.lineTo(px(0), height); }
  if (yMin <= 0 && yMax >= 0) { ctx.moveTo(0, py(0)); ctx.lineTo(width, py(0)); }
  ctx.stroke();
  try {
    ctx.strokeStyle = '#263929'; ctx.lineWidth = 2.5; ctx.beginPath();
    let penDown = false, previousY;
    for (let pixel = 0; pixel <= width; pixel++) {
      const x = xMin + pixel / width * (xMax - xMin);
      const y = evaluateMath($('#graph-expression').value, x);
      if (y < yMin || y > yMax || (previousY !== undefined && Math.abs(y - previousY) > (yMax - yMin) / 3)) { penDown = false; previousY = y; continue; }
      if (penDown) ctx.lineTo(pixel, py(y)); else { ctx.moveTo(pixel, py(y)); penDown = true; }
      previousY = y;
    }
    ctx.stroke(); $('#graph-error').textContent = '';
  } catch (error) { $('#graph-error').textContent = error.message; }
}

function saveActiveNote() {
  const note = activeNote();
  if (!note) return;
  note.title = noteTitle.value;
  note.body = noteBody.value;
  note.updatedAt = Date.now();
  persist();
  renderNoteList();
  updateWordCount();
}

function setTheme(theme) {
  workspace.settings.theme = theme;
  const resolved = theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;
  document.documentElement.dataset.theme = resolved;
  $('#theme-select').value = theme;
  persist();
}

function setFormat(format) {
  workspace.settings.format = format;
  const labels = { plain: 'Plain text', markdown: 'Markdown', checklist: 'Checklist' };
  $('#format-mode').textContent = labels[format];
  $('#format-select').value = format;
  noteBody.placeholder = format === 'checklist'
    ? 'Start a list. Press Enter to add the next task…'
    : 'Start writing. Your ideas are saved automatically in this browser…';
  persist();
}

function insertAtCursor(value) {
  const start = noteBody.selectionStart;
  const end = noteBody.selectionEnd;
  noteBody.setRangeText(value, start, end, 'select');
  noteBody.focus();
  saveActiveNote();
}

function renderFlashcards() {
  const sets = flashcardSets().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const set = activeSet();
  const grid = $('#flashcard-sets-grid');
  $('#flashcard-sets-view').classList.toggle('hidden', Boolean(set));
  $('#flashcard-study-view').classList.toggle('hidden', !set);
  grid.replaceChildren();
  $('#flashcard-sets-count').textContent = `${sets.length} ${sets.length === 1 ? 'set' : 'sets'}`;
  $('#flashcard-sets-empty').classList.toggle('hidden', sets.length > 0);

  sets.forEach(item => {
    const tile = document.createElement('article');
    tile.className = 'flashcard-set-tile';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'flashcard-set-open';
    open.innerHTML = '<span class="set-card-art"><span class="set-card-stack">▱</span></span><span class="set-tile-meta"><strong class="set-tile-title"></strong><small class="set-tile-count"></small></span><span class="set-tile-preview"></span>';
    open.querySelector('.set-tile-title').textContent = item.title;
    open.querySelector('.set-tile-count').textContent = `${item.cards.length} ${item.cards.length === 1 ? 'flashcard' : 'flashcards'}`;
    open.querySelector('.set-tile-preview').textContent = item.cards[0]?.question || 'An empty set — add your first card';
    open.addEventListener('click', () => openSet(item.id));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'set-delete-button';
    remove.setAttribute('aria-label', `Delete ${item.title}`);
    remove.title = 'Delete set';
    remove.textContent = '×';
    remove.addEventListener('click', () => deleteSet(item.id));
    tile.append(open, remove);
    grid.append(tile);
  });

  if (!set) return;
  $('#active-set-title').textContent = set.title;
  $('#active-set-count').textContent = `${set.cards.length} ${set.cards.length === 1 ? 'card' : 'cards'}`;
  $('#deck-side-count').textContent = set.cards.length;
  if (selectedCard >= set.cards.length) selectedCard = Math.max(0, set.cards.length - 1);
  const card = set.cards[selectedCard];
  $('#card-position').textContent = card ? `${selectedCard + 1} / ${set.cards.length}` : 'No cards yet';
  $('#card-face-label').textContent = cardFlipped ? 'ANSWER' : 'QUESTION';
  $('#card-content').textContent = card ? (cardFlipped ? card.answer : card.question) : 'Add your first flashcard to this set.';
  $('#study-card').classList.toggle('is-flipped', cardFlipped);
  $('#study-card').disabled = !card;
  const list = $('#flashcard-list');
  list.replaceChildren();
  set.cards.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = `flashcard-row${index === selectedCard ? ' active' : ''}`;
    const select = document.createElement('button');
    select.type = 'button';
    select.className = 'flashcard-row-select';
    select.innerHTML = '<span class="flashcard-row-number"></span><span class="flashcard-row-question"></span><span class="flashcard-row-arrow">›</span>';
    select.querySelector('.flashcard-row-number').textContent = String(index + 1).padStart(2, '0');
    select.querySelector('.flashcard-row-question').textContent = item.question || 'Untitled question';
    select.addEventListener('click', () => { selectedCard = index; cardFlipped = false; renderFlashcards(); });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-card-button';
    remove.setAttribute('aria-label', `Delete flashcard ${index + 1}`);
    remove.title = 'Delete flashcard';
    remove.textContent = '×';
    remove.addEventListener('click', () => deleteCard(item.id));
    row.append(select, remove);
    list.append(row);
  });
}

function openSet(setId) {
  selectedSetId = setId;
  workspace.selectedNoteId = setId;
  selectedCard = 0;
  cardFlipped = false;
  persist();
  renderNoteList();
  setView('flashcards');
}

function openSetCreator() {
  $('#set-creator').classList.remove('hidden');
  $('#set-title').value = '';
  $('#set-title').focus();
}

function showFlashcardSetList() {
  selectedSetId = null;
  if (activeNote()?.type === 'flashcard-set') {
    workspace.selectedNoteId = workspace.notes.find(note => note.type === 'note')?.id || null;
    persist();
    renderNoteList();
  }
  setView('flashcards');
}

function createSet(title) {
  const set = {
    id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: 'flashcard-set',
    title: title || 'Untitled set',
    cards: [],
    updatedAt: Date.now()
  };
  workspace.notes.unshift(set);
  workspace.selectedNoteId = set.id;
  selectedSetId = set.id;
  selectedCard = 0;
  persist();
  renderNoteList();
  $('#set-creator').classList.add('hidden');
  setView('flashcards');
  showToast('Flashcard set created');
}

function addCard(question, answer) {
  const set = activeSet();
  if (!set) return;
  set.cards.push({ id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, question, answer });
  set.updatedAt = Date.now();
  workspace.selectedNoteId = set.id;
  selectedCard = set.cards.length - 1;
  cardFlipped = false;
  persist();
  renderNoteList();
  renderFlashcards();
  $('#card-creator').classList.add('hidden');
  $('#card-question').value = '';
  $('#card-answer').value = '';
  showToast('Flashcard added to set');
}

async function deleteCard(cardId) {
  const set = activeSet();
  const card = set?.cards.find(item => item.id === cardId);
  if (!set || !card || !await confirmDeletion('Delete this flashcard?', `“${card.question || 'Untitled question'}” will be permanently removed from “${set.title}”.`)) return;
  set.cards = set.cards.filter(card => card.id !== cardId);
  set.updatedAt = Date.now();
  selectedCard = Math.min(selectedCard, Math.max(0, set.cards.length - 1));
  cardFlipped = false;
  persist();
  renderNoteList();
  renderFlashcards();
  showToast('Flashcard deleted');
}

async function deleteSet(setId) {
  const set = flashcardSets().find(item => item.id === setId);
  if (!set || !await confirmDeletion('Delete this flashcard set?', `“${set.title}” and all ${set.cards.length} ${set.cards.length === 1 ? 'flashcard' : 'flashcards'} in it will be permanently removed.`)) return;
  workspace.notes = workspace.notes.filter(note => note.id !== setId);
  if (workspace.selectedNoteId === setId) workspace.selectedNoteId = workspace.notes.find(note => note.type === 'note')?.id || null;
  if (selectedSetId === setId) selectedSetId = null;
  selectedCard = 0;
  persist();
  renderNoteList();
  renderFlashcards();
  showToast('Flashcard set deleted');
}

function getEmbedUrl(embed) {
  const value = embed.trim();
  if (!value.startsWith('<')) return value;
  return new DOMParser().parseFromString(value, 'text/html').querySelector('iframe')?.getAttribute('src') || '';
}

function renderGameLibrary() {
  const container = $('#games-library-list');
  const favoritesContainer = $('#favorite-games-list');
  const query = $('#game-search').value.trim().toLocaleLowerCase();
  const filteredGames = [...games]
    .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }))
    .filter(game => Boolean(game.src))
    .filter(game => `${game.title} ${game.category} ${game.description}`.toLocaleLowerCase().includes(query));
  const favorites = filteredGames.filter(game => game.src && workspace.favoriteGames.includes(game.id || game.title));
  container.replaceChildren();
  favoritesContainer.replaceChildren();
  $('#games-result-count').textContent = `${filteredGames.length} ${filteredGames.length === 1 ? 'game' : 'games'}`;
  $('#no-games-message').classList.toggle('hidden', filteredGames.length !== 0);
  $('#favorites-section').classList.toggle('hidden', favorites.length === 0);

  function createGameTile(game) {
    const tile = document.createElement('article');
    tile.className = `game-tile${game.src ? '' : ' coming-soon'}`;
    const launch = document.createElement('button');
    launch.type = 'button';
    launch.className = 'game-art';
    launch.disabled = !game.src;
    launch.setAttribute('aria-label', game.src ? `Play ${game.title}` : `${game.title}, coming soon`);
    if (game.preview) {
      const image = document.createElement('img');
      image.src = game.preview;
      image.alt = '';
      image.loading = 'lazy';
      launch.append(image);
    } else {
      launch.innerHTML = '<span class="art-placeholder">✦</span>';
    }
    const badge = document.createElement('span');
    badge.className = 'game-category-badge';
    badge.textContent = game.category;
    launch.append(badge);
    const play = document.createElement('span');
    play.className = 'art-play';
    play.textContent = game.src ? '▶ Play' : 'Soon';
    launch.append(play);
    const favorite = document.createElement('button');
    const isFavorite = workspace.favoriteGames.includes(game.id || game.title);
    favorite.type = 'button';
    favorite.className = `favorite-toggle${isFavorite ? ' is-favorite' : ''}`;
    favorite.textContent = isFavorite ? '★' : '☆';
    favorite.disabled = !game.src;
    favorite.title = isFavorite ? 'Remove from favorites' : 'Add to favorites';
    favorite.setAttribute('aria-label', favorite.title);
    favorite.setAttribute('aria-pressed', String(isFavorite));
    favorite.addEventListener('click', event => {
      event.stopPropagation();
      const gameKey = game.id || game.title;
      workspace.favoriteGames = isFavorite
        ? workspace.favoriteGames.filter(key => key !== gameKey)
        : [...workspace.favoriteGames, gameKey];
      persist();
      renderGameLibrary();
    });
    const detail = document.createElement('div');
    detail.className = 'game-tile-info';
    const category = document.createElement('span');
    category.className = 'game-tile-category';
    category.textContent = game.category;
    const title = document.createElement('h3');
    title.textContent = game.title;
    const description = document.createElement('p');
    description.textContent = game.description;
    detail.append(category, title, description);
    tile.append(launch, favorite, detail);
    launch.addEventListener('click', () => launchGame(game));
    return tile;
  }

  favorites.forEach(game => favoritesContainer.append(createGameTile(game)));
  filteredGames.forEach(game => container.append(createGameTile(game)));
}

function renderGames() {
  setView('games');
  selectedGame = null;
  $('#game-search').value = '';
  $('#game-catalog-view').classList.remove('hidden');
  $('#game-player-view').classList.add('hidden');
  $('#game-frame-host').replaceChildren();
  renderGameLibrary();
}

function showGames() {
  const gameTab = window.open('about:blank', '_blank');
  if (!gameTab) {
    renderGames();
    showToast('Pop-ups are blocked. The game library opened here instead.');
    return;
  }
  const gameUrl = new URL(window.location.href);
  gameUrl.searchParams.set('developerPreview', '1');
  const doc = gameTab.document;
  doc.title = 'Home - Classroom';
  doc.documentElement.style.cssText = 'width:100%;height:100%;margin:0;background:#11131b;';
  doc.body.style.cssText = 'width:100%;height:100%;margin:0;overflow:hidden;background:#11131b;';
  const icon = doc.createElement('link');
  icon.rel = 'icon';
  icon.type = 'image/svg+xml';
  icon.href = new URL('classroom-favicon.svg', window.location.href).href;
  doc.head.append(icon);
  const frame = doc.createElement('iframe');
  frame.src = gameUrl.href;
  frame.title = 'Game library';
  frame.allow = 'fullscreen; gamepad; autoplay';
  frame.allowFullscreen = true;
  frame.style.cssText = 'display:block;width:100%;height:100%;border:0;background:#11131b;';
  doc.body.replaceChildren(frame);
  showToast('Game library opened in a new tab');
}

function launchGame(game) {
  const url = getEmbedUrl(game.src);
  if (!url) return;
  selectedGame = game;
  $('#selected-game-title').textContent = game.title;
  const frame = document.createElement('iframe');
  frame.id = 'active-game-frame';
  frame.src = url;
  frame.title = game.title;
  frame.allow = 'fullscreen; gamepad; autoplay';
  frame.allowFullscreen = true;
  $('#game-frame-host').replaceChildren(frame);
  $('#game-catalog-view').classList.add('hidden');
  $('#game-player-view').classList.remove('hidden');
}

$('#new-note-button').addEventListener('click', () => {
  const menu = $('#new-item-menu');
  const isOpening = menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !isOpening);
  $('#new-note-button').setAttribute('aria-expanded', String(isOpening));
});
document.addEventListener('click', event => {
  if (!event.target.closest('.new-item-wrap')) {
    $('#new-item-menu').classList.add('hidden');
    $('#new-note-button').setAttribute('aria-expanded', 'false');
  }
});
document.querySelectorAll('[data-create-type]').forEach(button => button.addEventListener('click', () => {
  $('#new-item-menu').classList.add('hidden');
  $('#new-note-button').setAttribute('aria-expanded', 'false');
  if (button.dataset.createType === 'flashcard') {
    showFlashcardSetList();
    openSetCreator();
  } else {
    createNote();
  }
}));
$('#empty-new-note').addEventListener('click', createNote);
$('#note-title').addEventListener('input', saveActiveNote);
$('#note-body').addEventListener('input', saveActiveNote);
$('#search-input').addEventListener('input', renderNoteList);
$('#delete-note-button').addEventListener('click', async () => {
  const note = activeNote();
  if (!note || !await confirmDeletion('Delete this note?', `“${note.title || 'Untitled note'}” will be permanently removed.`)) return;
  workspace.notes = workspace.notes.filter(item => item.id !== note.id);
  workspace.selectedNoteId = workspace.notes.find(item => item.type === 'note')?.id || null;
  persist();
  showNote();
  showToast('Note deleted');
});
$('#confirm-delete-action').addEventListener('click', () => $('#delete-confirm-dialog').close('confirm'));
$('#confirm-delete-cancel').addEventListener('click', () => $('#delete-confirm-dialog').close('cancel'));
$('#confirm-delete-close').addEventListener('click', () => $('#delete-confirm-dialog').close('cancel'));
$('#feature-popup-close').addEventListener('click', () => dismissFeaturesPopup());
$('#feature-popup-start').addEventListener('click', () => dismissFeaturesPopup());

document.querySelectorAll('.nav-item[data-view]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.view === 'notes') openNotesWorkspace();
  else if (button.dataset.view === 'flashcards') showFlashcardSetList();
  else setView(button.dataset.view);
}));
$('#top-settings').addEventListener('click', () => setView('settings'));
$('#mobile-menu').addEventListener('click', () => $('#sidebar').classList.toggle('mobile-open'));
document.querySelectorAll('.calculator-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.calculator-tab').forEach(item => {
    const active = item === tab;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.calculator-panel').forEach(panel => panel.classList.add('hidden'));
  const panels = { basic: 'basic-calculator', scientific: 'scientific-calculator', graph: 'graph-calculator' };
  $(`#${panels[tab.dataset.calculator]}`).classList.remove('hidden');
  if (tab.dataset.calculator === 'graph') requestAnimationFrame(drawGraph);
}));
document.querySelectorAll('.calc-keypad').forEach(keypad => keypad.addEventListener('click', event => {
  const key = event.target.closest('[data-value]');
  if (!key) return;
  const input = $(`#${keypad.dataset.target}`);
  const result = $(`#${keypad.dataset.target.replace('expression', 'result')}`);
  if (key.dataset.value === 'clear') { input.value = ''; result.textContent = 'Ready'; input.focus(); return; }
  if (key.dataset.value === 'equals') { calculate(input.id, result.id); input.focus(); return; }
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.setRangeText(key.dataset.value, start, end, 'end'); input.focus();
}));
['basic-expression', 'scientific-expression'].forEach(id => $(`#${id}`).addEventListener('keydown', event => {
  if (event.key === 'Enter') { event.preventDefault(); calculate(id, id.replace('expression', 'result')); }
}));
$('#graph-form').addEventListener('submit', event => { event.preventDefault(); drawGraph(); });
$('#graph-keypad').addEventListener('click', event => {
  const key = event.target.closest('button');
  if (!key) return;
  const input = $('#graph-expression'), action = key.dataset.graphAction;
  if (action === 'graph' || action === 'enter') { drawGraph(); return; }
  if (action === 'y') { input.focus(); input.select(); return; }
  if (action === 'window') { $('#graph-xmin').focus(); return; }
  if (action === 'zoom') {
    $('#graph-xmin').value = '-10'; $('#graph-xmax').value = '10';
    $('#graph-ymin').value = '-10'; $('#graph-ymax').value = '10'; drawGraph(); return;
  }
  if (action === 'trace') { $('#graph-calculator').classList.toggle('trace-mode'); return; }
  if (action === 'clear') { input.value = ''; input.focus(); drawGraph(); return; }
  if (action === 'delete') {
    const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? input.value.length;
    input.setRangeText('', start === end ? Math.max(0, start - 1) : start, end, 'end'); input.focus(); return;
  }
  if (key.dataset.graphValue) {
    const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? input.value.length;
    input.setRangeText(key.dataset.graphValue, start, end, 'end'); input.focus();
  }
});
['graph-xmin', 'graph-xmax', 'graph-ymin', 'graph-ymax'].forEach(id => $(`#${id}`).addEventListener('change', drawGraph));
$('#graph-canvas').addEventListener('mousemove', event => {
  const rect = event.currentTarget.getBoundingClientRect();
  const xMin = Number($('#graph-xmin').value), xMax = Number($('#graph-xmax').value);
  const x = xMin + (event.clientX - rect.left) / rect.width * (xMax - xMin);
  try { $('#graph-coordinate').textContent = `X: ${x.toFixed(2)}   Y: ${evaluateMath($('#graph-expression').value, x).toFixed(2)}`; }
  catch { $('#graph-coordinate').textContent = `X: ${x.toFixed(2)}   Y: —`; }
});
$('#graph-canvas').addEventListener('mouseleave', () => { $('#graph-coordinate').textContent = 'X: 0.00   Y: 0.00'; });
window.addEventListener('resize', () => {
  if (currentView === 'calculators' && !$('#graph-calculator').classList.contains('hidden')) drawGraph();
});
document.querySelectorAll('.editor-toolbar button[data-insert]').forEach(button => button.addEventListener('click', () => insertAtCursor(button.dataset.insert)));

$('#theme-select').addEventListener('change', event => setTheme(event.target.value));
$('#format-select').addEventListener('change', event => setFormat(event.target.value));
$('#developer-form').addEventListener('submit', event => {
  event.preventDefault();
  if ($('#developer-code').value === DEVELOPER_ACCESS_CODE) {
    $('#developer-error').textContent = '';
    $('#developer-code').value = '';
    showGames();
  } else {
    $('#developer-error').textContent = 'That code did not match. Try again.';
  }
});
$('#exit-games').addEventListener('click', () => {
  if (new URLSearchParams(window.location.search).get('developerPreview') === '1' && window.top !== window.self) {
    window.top.close();
    if (window.top.closed) return;
  }
  $('#game-frame-host').replaceChildren();
  openNotesWorkspace();
  showToast('Developer preview closed');
});
$('#game-search').addEventListener('input', renderGameLibrary);
$('#back-to-library').addEventListener('click', () => {
  $('#game-frame-host').replaceChildren();
  selectedGame = null;
  $('#game-player-view').classList.add('hidden');
  $('#game-catalog-view').classList.remove('hidden');
  renderGameLibrary();
});
$('#fullscreen-game').addEventListener('click', async () => {
  const frame = $('#active-game-frame');
  if (!frame) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (frame.requestFullscreen) await frame.requestFullscreen();
    else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
    else showToast('Fullscreen is not supported by this browser');
  } catch { showToast('The browser could not open fullscreen'); }
});
document.addEventListener('fullscreenchange', () => {
  $('#fullscreen-game').textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
});

$('#create-set-open').addEventListener('click', openSetCreator);
$('#sets-empty-create').addEventListener('click', openSetCreator);
$('#close-set-creator').addEventListener('click', () => $('#set-creator').classList.add('hidden'));
$('#cancel-set').addEventListener('click', () => $('#set-creator').classList.add('hidden'));
$('#set-creator').addEventListener('submit', event => {
  event.preventDefault();
  createSet($('#set-title').value.trim());
});
$('#back-to-sets').addEventListener('click', () => {
  showFlashcardSetList();
});
$('#delete-active-set').addEventListener('click', () => { if (selectedSetId) deleteSet(selectedSetId); });
$('#add-card-open').addEventListener('click', () => { $('#card-creator').classList.remove('hidden'); $('#card-question').focus(); });
$('#close-card-creator').addEventListener('click', () => $('#card-creator').classList.add('hidden'));
$('#cancel-card').addEventListener('click', () => $('#card-creator').classList.add('hidden'));
$('#card-creator').addEventListener('submit', event => {
  event.preventDefault();
  addCard($('#card-question').value.trim(), $('#card-answer').value.trim());
});
$('#study-card').addEventListener('click', () => { if (activeSet()?.cards.length) { cardFlipped = !cardFlipped; renderFlashcards(); } });
$('#previous-card').addEventListener('click', () => { const cards = activeSet()?.cards || []; if (cards.length) { selectedCard = (selectedCard - 1 + cards.length) % cards.length; cardFlipped = false; renderFlashcards(); } });
$('#next-card').addEventListener('click', () => { const cards = activeSet()?.cards || []; if (cards.length) { selectedCard = (selectedCard + 1) % cards.length; cardFlipped = false; renderFlashcards(); } });

document.addEventListener('keydown', event => {
  const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName) || event.target.isContentEditable;
  if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'n' && !isTyping && !['games', 'calculators'].includes(currentView)) {
    event.preventDefault();
    createNote();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    (currentView === 'games' && !$('#game-catalog-view').classList.contains('hidden') ? $('#game-search') : $('#search-input')).focus();
  }
  if (event.key === '/' && currentView === 'games' && !$('#game-catalog-view').classList.contains('hidden') && !['INPUT', 'TEXTAREA'].includes(event.target.tagName)) {
    event.preventDefault();
    $('#game-search').focus();
  }
  if (event.key === 'Escape') $('#sidebar').classList.remove('mobile-open');
  if (currentView === 'notes' && activeNote()?.type !== 'flashcard' && event.key === 'Enter' && event.target === noteBody && workspace.settings.format === 'checklist') {
    const lineStart = noteBody.value.lastIndexOf('\n', noteBody.selectionStart - 1) + 1;
    const line = noteBody.value.slice(lineStart, noteBody.selectionStart);
    if (/^\s*- \[ \] /.test(line)) {
      event.preventDefault();
      insertAtCursor('\n- [ ] ');
    }
  }
});

if (workspace.notes.length && !workspace.notes.some(note => note.id === workspace.selectedNoteId)) workspace.selectedNoteId = workspace.notes[0].id;
renderNoteList();
if (activeNote()?.type === 'flashcard-set') {
  selectedSetId = activeNote().id;
  setView('flashcards');
} else {
  showNote();
  renderFlashcards();
}
setTheme(workspace.settings.theme);
setFormat(workspace.settings.format);
if (new URLSearchParams(window.location.search).get('developerPreview') === '1') renderGames();
if (new URLSearchParams(window.location.search).get('developerPreview') !== '1' && !localStorage.getItem('paper-notes.features-popup-dismissed')) {
  setTimeout(() => $('#features-dialog').showModal(), 350);
}
function dismissFeaturesPopup() {
  localStorage.setItem('paper-notes.features-popup-dismissed', 'true');
  $('#features-dialog').close();
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (workspace.settings.theme === 'system') setTheme('system');
});
