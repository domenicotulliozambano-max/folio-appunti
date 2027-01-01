// =========================================================================
// FOLIO PWA — Appunti, Articoli & Richiamo Rapido (Offline-First)
// =========================================================================

const TOPIC_COLORS = [
  { id: 'coral', name: 'Corallo', hex: '#E85D4A' },
  { id: 'emerald', name: 'Smeraldo', hex: '#10B981' },
  { id: 'sky', name: 'Azzurro', hex: '#0EA5E9' },
  { id: 'amber', name: 'Ambra', hex: '#D97706' },
  { id: 'cobalt', name: 'Cobalto', hex: '#2563EB' },
  { id: 'teal', name: 'Ottanio', hex: '#0D9488' },
  { id: 'ruby', name: 'Rubino', hex: '#E11D48' },
  { id: 'olive', name: 'Oliva', hex: '#65A30D' },
  { id: 'terracotta', name: 'Terracotta', hex: '#C2410C' },
  { id: 'indigo', name: 'Indaco', hex: '#4F46E5' }
];

const FOLDER_SYMBOLS = ['📁', '📰', '💡', '💼', '🔬', '📚', '⚡', '🧭', '📈', '🎨', '🏛️', '🧩'];

const TYPE_LABELS = {
  appunto: 'Appunto',
  articolo: 'Articolo',
  documento: 'Documento'
};

const STORAGE_KEY = 'folio_archive_v1';

// =========================================================================
// THEME MANAGEMENT (Auto + Manual Toggle)
// =========================================================================
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('folio_theme', isDark ? 'dark' : 'light');
  showToast(isDark ? 'Tema scuro attivato' : 'Tema chiaro attivato');
}

// =========================================================================
// PWA SERVICE WORKER & MOBILE INSTALL PROMPT
// =========================================================================
let deferredInstallPrompt = null;

function isStandaloneMode() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (!isStandaloneMode() && !localStorage.getItem('folio_install_dismissed')) {
    document.getElementById('install-banner').classList.remove('hidden');
  }
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  document.getElementById('install-banner').classList.add('hidden');
  showToast('Folio installata sulla Home!');
});

function initInstallBanner() {
  if (isStandaloneMode() || localStorage.getItem('folio_install_dismissed')) return;
  if (isMobileDevice()) {
    document.getElementById('install-banner').classList.remove('hidden');
  }
}

async function handleInstallClick() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      document.getElementById('install-banner').classList.add('hidden');
    }
    deferredInstallPrompt = null;
  } else {
    openIconModal();
  }
}

function dismissInstallBanner() {
  document.getElementById('install-banner').classList.add('hidden');
  localStorage.setItem('folio_install_dismissed', '1');
}

function openInstallHelpModal() {
  closeMobileSidebar();
  openIconModal();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// =========================================================================
// INITIAL DATASET & PERSISTENCE
// =========================================================================
function isoDaysAgo(daysAgo, hours = 10, mins = 15) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hours, mins, 0, 0);
  return d.toISOString();
}

function dateOffsetStr(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function createInitialData() {
  const folders = [
    { id: 'f-letture', name: 'Letture & Articoli', parentId: null, color: '#0EA5E9', icon: '📰' },
    { id: 'f-economia', name: 'Economia & Mercati', parentId: 'f-letture', color: '#D97706', icon: '📈' },
    { id: 'f-scienza', name: 'Scienza & Salute', parentId: 'f-letture', color: '#10B981', icon: '🔬' },
    { id: 'f-lavoro', name: 'Lavoro & Progetti', parentId: null, color: '#E85D4A', icon: '💼' },
    { id: 'f-riunioni', name: 'Note Riunioni', parentId: 'f-lavoro', color: '#C2410C', icon: '⚡' },
    { id: 'f-documenti', name: 'Documenti & Contratti', parentId: 'f-lavoro', color: '#E11D48', icon: '🏛️' },
    { id: 'f-tech', name: 'Tecnologia & AI', parentId: null, color: '#2563EB', icon: '🧩' },
    { id: 'f-prompt', name: 'Guide & Workflow', parentId: 'f-tech', color: '#0D9488', icon: '🧭' },
    { id: 'f-idee', name: 'Idee Personali', parentId: null, color: '#65A30D', icon: '💡' }
  ];

  const notes = [
    {
      id: 'n-1',
      refCode: 'REF-001',
      recallAlias: 'guida-rapida',
      title: 'Benvenuto in Folio: organizza appunti e articoli e ritrovali in 3 secondi',
      type: 'articolo',
      folderId: 'f-prompt',
      sourceUrl: '',
      tags: ['metodo', 'produttività', 'ricerca'],
      pinned: true,
      recallDate: dateOffsetStr(0),
      createdAt: isoDaysAgo(0, 10, 40),
      updatedAt: isoDaysAgo(0, 10, 40),
      content: `## Il tuo archivio sempre in tasca\n\nFolio cataloga automaticamente ogni appunto, documento o articolo incollato per **data di inserimento** e lo suddivide in **cartelle e sotto-cartelle con colori distintivi**.\n\n> Un archivio è utile quanto la velocità con cui riesci a richiamare l'informazione chiave al momento giusto.\n\n### Funzionalità principali\n- Tocca **Incolla** per archiviare articoli web, email o file (\`.txt\`, \`.md\`, \`.html\`) con pulizia automatica del testo.\n- Crea **cartelle e sotto-cartelle** dal menu laterale scegliendo un colore distintivo per ogni argomento.\n- Usa **Cerca / Rintraccia (⌘K)** per trovare qualsiasi parola, codice \`@REF-001\`, alias \`@guida-rapida\` o mese e saltare subito al passaggio evidenziato.\n- Imposta un ==promemoria di richiamo== sugli articoli da rileggere.`
    },
    {
      id: 'n-2',
      refCode: 'REF-002',
      recallAlias: 'sintesi-mercati',
      title: 'Outlook Europeo: tassi, energia e investimenti infrastrutturali',
      type: 'articolo',
      folderId: 'f-economia',
      sourceUrl: 'https://esempio.it/economia/outlook-europa',
      tags: ['europa', 'macroeconomia', 'tassi'],
      pinned: false,
      recallDate: dateOffsetStr(2),
      createdAt: isoDaysAgo(1, 16, 20),
      updatedAt: isoDaysAgo(1, 16, 20),
      content: `## Punti salienti dell'articolo incollato\n\n- **Stabilizzazione dei tassi reali** con maggiore prevedibilità per le PMI.\n- Accelerazione degli investimenti su **reti elettriche intelligenti** e storage rinnovabile.\n- Crescita della domanda di ==automazione industriale== nei distretti produttivi.\n\n### Citazione da conservare\n> Le aziende che integrano sistemi di conoscenza interna riducono del 28% il tempo speso nella ricerca documentale.`
    },
    {
      id: 'n-3',
      refCode: 'REF-003',
      recallAlias: 'checklist-contratti',
      title: 'Checklist revisione contratti fornitori e clausole SLA',
      type: 'documento',
      folderId: 'f-documenti',
      sourceUrl: '',
      tags: ['contratti', 'sla', 'verifica'],
      pinned: true,
      recallDate: dateOffsetStr(0),
      createdAt: isoDaysAgo(3, 9, 15),
      updatedAt: isoDaysAgo(2, 14, 10),
      content: `## Verifica clausole prima della firma\n\n- Controllare preavviso di disdetta (minimo 30 giorni, preferibilmente senza rinnovo tacito).\n- Verificare i **tempi di risposta garantiti (SLA)** e le penali di disservizio.\n- Confermare l'esportabilità integrale dei dati in formato aperto (\`JSON\` / \`CSV\`).`
    },
    {
      id: 'n-4',
      refCode: 'REF-004',
      recallAlias: 'sonno-memoria',
      title: 'Consolidamento della memoria e cicli di sonno profondo',
      type: 'articolo',
      folderId: 'f-scienza',
      sourceUrl: 'https://esempio.it/scienza/sonno-memoria',
      tags: ['neuroscienze', 'salute'],
      pinned: false,
      recallDate: '',
      createdAt: isoDaysAgo(9, 21, 5),
      updatedAt: isoDaysAgo(9, 21, 5),
      content: `## Sintesi ricerca\n\nDurante le fasi di sonno a onde lente l'ippocampo trasferisce le informazioni acquisite nella giornata verso la corteccia prefrontale.\n\n- Evitare luce blu intensa nei 45 minuti precedenti il riposo.\n- Una breve **rilettura attiva** di 5 minuti degli appunti chiave favorisce la ritenzione a lungo termine.`
    },
    {
      id: 'n-5',
      refCode: 'REF-005',
      recallAlias: 'note-roadmap',
      title: 'Verbale riunione: priorità trimestrali e prossimi passi',
      type: 'appunto',
      folderId: 'f-riunioni',
      sourceUrl: '',
      tags: ['roadmap', 'team'],
      pinned: false,
      recallDate: dateOffsetStr(5),
      createdAt: isoDaysAgo(14, 11, 30),
      updatedAt: isoDaysAgo(14, 12, 10),
      content: `## Decisioni prese\n\n- Priorità assoluta alla **velocità di ricerca** e alla fruibilità su smartphone.\n- Ridurre a 2 tocchi l'inserimento di nuovi articoli incollati.\n- Raccogliere feedback con revisione a fine mese.`
    },
    {
      id: 'n-6',
      refCode: 'REF-006',
      recallAlias: 'spunti-personali',
      title: 'Lista letture e idee personali',
      type: 'appunto',
      folderId: 'f-idee',
      sourceUrl: '',
      tags: ['libri', 'ispirazione'],
      pinned: false,
      recallDate: '',
      createdAt: isoDaysAgo(35, 18, 45),
      updatedAt: isoDaysAgo(35, 18, 45),
      content: `## Spunti da approfondire\n\n- Raccolta di saggi sul design dell'informazione.\n- Archivio personale delle citazioni più utili incontrate durante l'anno.\n- Revisione settimanale di 15 minuti il venerdì per gli appunti in scadenza.`
    }
  ];

  return {
    folders,
    notes,
    nextRefNumber: 7,
    recentIds: ['n-1', 'n-3', 'n-2'],
    savedSearches: [
      { id: 'sq-1', label: 'Articoli economia', query: 'europa', type: 'articolo' },
      { id: 'sq-2', label: 'Contratti & SLA', query: 'SLA', type: 'documento' }
    ],
    expandedFolders: { 'f-letture': true, 'f-lavoro': true, 'f-tech': true }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.folders) && Array.isArray(parsed.notes)) {
        return {
          folders: parsed.folders,
          notes: parsed.notes,
          nextRefNumber: parsed.nextRefNumber || (parsed.notes.length + 1),
          recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : [],
          savedSearches: Array.isArray(parsed.savedSearches) ? parsed.savedSearches : [],
          expandedFolders: parsed.expandedFolders || {}
        };
      }
    }
  } catch (e) {}
  return createInitialData();
}

let db = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    showToast('Spazio browser esaurito: esporta un backup JSON');
  }
}

// =========================================================================
// UI STATE
// =========================================================================
const ui = {
  activeView: 'all',
  selectedNoteId: db.notes[0]?.id || null,
  editorMode: 'read',
  listViewMode: localStorage.getItem('folio_list_view') || 'compact',
  quickSearch: '',
  groupBy: 'date',
  sortBy: 'newest',
  typeFilter: 'all',
  datePreset: 'all',
  dateFrom: '',
  dateTo: '',
  inDocQuery: '',
  inDocMatchIdx: 0,
  recallFacetType: 'all',
  recallFacetFolder: 'all',
  recallFacetStatus: 'all',
  recallSortBy: 'newest',
  recallSelectedIdx: 0,
  editingFolderId: null,
  folderDraftColor: TOPIC_COLORS[0].hex,
  folderDraftIcon: FOLDER_SYMBOLS[0],
  confirmCallback: null
};

// =========================================================================
// HELPERS
// =========================================================================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getFolderById(id) {
  return db.folders.find(f => f.id === id) || null;
}

function getFolderPath(folderId) {
  const f = getFolderById(folderId);
  if (!f) return { label: 'Senza cartella', shortLabel: 'Senza cartella', color: '#64748B', icon: '📄', parent: null, folder: null };
  if (f.parentId) {
    const p = getFolderById(f.parentId);
    return {
      label: p ? `${p.name} › ${f.name}` : f.name,
      shortLabel: f.name,
      color: f.color,
      icon: f.icon || '📁',
      parent: p,
      folder: f
    };
  }
  return { label: f.name, shortLabel: f.name, color: f.color, icon: f.icon || '📁', parent: null, folder: f };
}

function getSubfolderIds(parentId) {
  return db.folders.filter(f => f.parentId === parentId).map(f => f.id);
}

function countNotesInFolder(folderId, includeChildren = true) {
  const ids = new Set([folderId]);
  if (includeChildren) getSubfolderIds(folderId).forEach(id => ids.add(id));
  return db.notes.filter(n => ids.has(n.folderId)).length;
}

function formatShortDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: 'short' }) + ' · ' +
         d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

function formatFullDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) + ' alle ' +
         d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

function getMonthKey(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const label = new Date(y, m - 1, 1).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function getDateGroupLabel(iso) {
  const d = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfItem = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startOfToday - startOfItem) / 86400000);
  if (diffDays === 0) return `Oggi — ${d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}`;
  if (diffDays === 1) return `Ieri — ${d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}`;
  if (diffDays > 1 && diffDays <= 7) return 'Ultimi 7 giorni';
  return formatMonthLabel(getMonthKey(iso));
}

function formatIsoDay(yyyyMmDd) {
  if (!yyyyMmDd) return '';
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });
}

function getRecallStatus(recallDate) {
  if (!recallDate) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (recallDate < today) return { state: 'overdue', cls: 'pill-overdue', label: `Scaduto (${formatIsoDay(recallDate)})`, shortLabel: `Scad. ${formatIsoDay(recallDate)}` };
  if (recallDate === today) return { state: 'today', cls: 'pill-today', label: 'Richiamo: Oggi', shortLabel: 'Oggi' };
  return { state: 'upcoming', cls: 'pill-upcoming', label: `Richiamo: ${formatIsoDay(recallDate)}`, shortLabel: formatIsoDay(recallDate) };
}

function stripMarkdown(md) {
  return String(md || '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__|\*|_|==|`)/g, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*]\s+/gm, '• ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n+/g, ' ')
    .trim();
}

const ACCENT_GROUPS = {
  a: '[aàáâãä]',
  e: '[eèéêë]',
  i: '[iìíîï]',
  o: '[oòóôõö]',
  u: '[uùúûü]',
  c: '[cç]',
  n: '[nñ]'
};

function normalizeSearchText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function buildAccentPattern(token) {
  const base = normalizeSearchText(token);
  return Array.from(base).map(ch => ACCENT_GROUPS[ch] || escapeRegExp(ch)).join('');
}

function formatShortDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });
}

function highlightTextHtml(rawText, query) {
  const safe = escapeHtml(rawText);
  const q = (query || '').trim();
  if (!q) return safe;
  const tokens = q.split(/\s+/).filter(t => t.length >= 2);
  if (!tokens.length) return safe;
  const rx = new RegExp(`(${tokens.map(buildAccentPattern).join('|')})`, 'gi');
  return safe.replace(rx, '<mark class="folio-mark">$1</mark>');
}

function extractMatchSnippet(content, query, maxLen = 135) {
  const plain = stripMarkdown(content);
  const q = (query || '').trim();
  if (!q) return plain.slice(0, maxLen) + (plain.length > maxLen ? '…' : '');
  let idx = plain.search(new RegExp(buildAccentPattern(q), 'i'));
  if (idx === -1) {
    const tok = q.split(/\s+/).find(t => t.length >= 2 && new RegExp(buildAccentPattern(t), 'i').test(plain));
    if (!tok) return plain.slice(0, maxLen) + (plain.length > maxLen ? '…' : '');
    idx = plain.search(new RegExp(buildAccentPattern(tok), 'i'));
  }
  const start = Math.max(0, idx - 40);
  const slice = plain.slice(start, start + maxLen);
  return (start > 0 ? '…' : '') + slice + (start + maxLen < plain.length ? '…' : '');
}

function renderMarkdownToHtml(md, highlightQuery = '') {
  const lines = String(md || '').split('\n');
  let html = '';
  let inList = false;

  const formatInline = (text) => {
    let s = escapeHtml(text);
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/==([^=]+)==/g, '<span class="hl-span">$1</span>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    return s;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (/^\s*[-*]\s+/.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${formatInline(line.replace(/^\s*[-*]\s+/, ''))}</li>`;
      continue;
    }
    if (inList) { html += '</ul>'; inList = false; }

    if (/^---+$/.test(line.trim())) html += '<hr />';
    else if (line.startsWith('### ')) html += `<h3>${formatInline(line.slice(4))}</h3>`;
    else if (line.startsWith('## ')) html += `<h2>${formatInline(line.slice(3))}</h2>`;
    else if (line.startsWith('# ')) html += `<h2>${formatInline(line.slice(2))}</h2>`;
    else if (line.startsWith('> ')) html += `<blockquote>${formatInline(line.slice(2))}</blockquote>`;
    else if (line.trim() !== '') html += `<p>${formatInline(line)}</p>`;
  }
  if (inList) html += '</ul>';
  if (!html.trim()) {
    html = `<p style="color:var(--muted-foreground);font-style:italic;">Elemento vuoto. Passa a "Modifica" per scrivere o incollare del contenuto.</p>`;
  }

  if (highlightQuery && highlightQuery.trim().length >= 2) {
    const container = document.createElement('div');
    container.innerHTML = html;
    const tokens = highlightQuery.trim().split(/\s+/).filter(t => t.length >= 2);
    if (tokens.length) {
      const rx = new RegExp(`(${tokens.map(buildAccentPattern).join('|')})`, 'gi');
      const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          rx.lastIndex = 0;
          if (rx.test(node.nodeValue)) {
            rx.lastIndex = 0;
            const span = document.createElement('span');
            span.innerHTML = escapeHtml(node.nodeValue).replace(rx, '<mark class="folio-mark">$1</mark>');
            node.replaceWith(span);
          }
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'SCRIPT' && node.tagName !== 'STYLE') {
          Array.from(node.childNodes).forEach(walk);
        }
      };
      walk(container);
      return container.innerHTML;
    }
  }
  return html;
}

function showToast(msg) {
  const wrap = document.getElementById('toast-container');
  wrap.innerHTML = `<div class="toast">${escapeHtml(msg)}</div>`;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { wrap.innerHTML = ''; }, 2400);
}

// =========================================================================
// FILTERING & SEARCH
// =========================================================================
function noteMatchesQuery(note, rawQuery) {
  const q = normalizeSearchText(rawQuery).trim();
  if (!q) return true;
  const fp = getFolderPath(note.folderId);
  const refNum = (note.refCode || '').replace(/^REF-/i, '');
  const haystack = normalizeSearchText([
    note.title, note.content, note.refCode, '@' + note.refCode, refNum,
    note.recallAlias, '@' + (note.recallAlias || ''), note.sourceUrl,
    ...(note.tags || []).map(t => '#' + t), ...(note.tags || []),
    fp.label, TYPE_LABELS[note.type] || note.type,
    formatMonthLabel(getMonthKey(note.createdAt)),
    formatShortDate(note.createdAt),
    note.createdAt.slice(0, 10)
  ].join(' '));
  return q.split(/\s+/).filter(Boolean).every(term => haystack.includes(term));
}

function sortNotesList(list, sortMode) {
  list.sort((a, b) => {
    if (sortMode === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortMode === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortMode === 'updated') return new Date(b.updatedAt) - new Date(a.updatedAt);
    if (sortMode === 'title') return (a.title || '').localeCompare(b.title || '', 'it', { sensitivity: 'base' });
    return 0;
  });
  return list;
}

function getBaseViewNotes() {
  let list = [...db.notes];

  if (ui.activeView === 'recalls') list = list.filter(n => Boolean(n.recallDate));
  else if (ui.activeView === 'pinned') list = list.filter(n => n.pinned);
  else if (ui.activeView === 'recent') {
    const map = new Map(db.notes.map(n => [n.id, n]));
    list = db.recentIds.map(id => map.get(id)).filter(Boolean);
  } else if (ui.activeView.startsWith('folder:')) {
    const fid = ui.activeView.slice(7);
    const allowed = new Set([fid, ...getSubfolderIds(fid)]);
    list = list.filter(n => allowed.has(n.folderId));
  } else if (ui.activeView.startsWith('month:')) {
    const mKey = ui.activeView.slice(6);
    list = list.filter(n => getMonthKey(n.createdAt) === mKey);
  }

  if (ui.datePreset !== 'all') {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    list = list.filter(n => {
      const ts = new Date(n.createdAt).getTime();
      if (ui.datePreset === 'today') return ts >= todayStart;
      if (ui.datePreset === '7d') return ts >= todayStart - 6 * 86400000;
      if (ui.datePreset === '30d') return ts >= todayStart - 29 * 86400000;
      if (ui.datePreset === 'custom') {
        const dStr = n.createdAt.slice(0, 10);
        if (ui.dateFrom && dStr < ui.dateFrom) return false;
        if (ui.dateTo && dStr > ui.dateTo) return false;
        return true;
      }
      return true;
    });
  }

  return list;
}

function getFilteredNotes() {
  let list = getBaseViewNotes();

  if (ui.typeFilter !== 'all') list = list.filter(n => n.type === ui.typeFilter);
  if (ui.quickSearch.trim()) list = list.filter(n => noteMatchesQuery(n, ui.quickSearch));

  if (ui.activeView === 'recalls') {
    list.sort((a, b) => (a.recallDate || '9999').localeCompare(b.recallDate || '9999'));
  } else if (ui.activeView !== 'recent') {
    sortNotesList(list, ui.sortBy);
  }

  return list;
}

function getArchiveFallbackMatches(excludedIds) {
  const q = ui.quickSearch.trim();
  if (!q) return [];
  const list = db.notes.filter(n => !excludedIds.has(n.id) && noteMatchesQuery(n, q));
  return sortNotesList(list, ui.sortBy);
}

// =========================================================================
// RENDER: SIDEBAR
// =========================================================================
function renderSidebar() {
  const today = new Date().toISOString().slice(0, 10);
  const dueRecalls = db.notes.filter(n => n.recallDate && n.recallDate <= today).length;
  const smartItems = [
    { id: 'all', label: 'Elenco Documenti', count: db.notes.length, icon: '🗂️' },
    { id: 'chronological', label: 'Catalogo per Data', count: db.notes.length, icon: '📅' },
    { id: 'recalls', label: 'Richiami & Scadenze', count: db.notes.filter(n => n.recallDate).length, urgent: dueRecalls, icon: '🔖' },
    { id: 'pinned', label: 'In Evidenza', count: db.notes.filter(n => n.pinned).length, icon: '⭐' },
    { id: 'recent', label: 'Richiamati di Recente', count: db.recentIds.filter(id => db.notes.some(n => n.id === id)).length, icon: '🕒' }
  ];

  document.getElementById('smart-views-nav').innerHTML = smartItems.map(item => `
    <button type="button" onclick="selectView('${item.id}')" class="nav-item ${ui.activeView === item.id ? 'active' : ''}">
      <span class="nav-item-left">
        <span>${item.icon}</span>
        <span class="truncate">${item.label}</span>
      </span>
      <span class="nav-item-right tabular">
        ${item.urgent > 0 ? `<span class="badge-urgent">${item.urgent}</span>` : ''}
        <span>${item.count}</span>
      </span>
    </button>`).join('');

  const roots = db.folders.filter(f => !f.parentId);
  document.getElementById('folder-tree').innerHTML = roots.map(folder => {
    const subs = db.folders.filter(f => f.parentId === folder.id);
    const expanded = db.expandedFolders[folder.id] !== false;
    const active = ui.activeView === `folder:${folder.id}`;
    const total = countNotesInFolder(folder.id, true);

    const subsHtml = subs.length && expanded ? `
      <div class="folder-sub-list" style="border-color:${folder.color}44;">
        ${subs.map(sub => {
          const subActive = ui.activeView === `folder:${sub.id}`;
          return `
            <div class="folder-row" style="${subActive ? `background:${sub.color}1e;font-weight:700;` : ''}">
              <button type="button" onclick="selectView('folder:${sub.id}')" class="folder-row-btn">
                <span class="nav-item-left">
                  <span class="color-dot" style="background:${sub.color};"></span>
                  <span class="truncate">${escapeHtml(sub.name)}</span>
                </span>
                <span class="tabular" style="font-size:12px;color:var(--muted-foreground);">${countNotesInFolder(sub.id, false)}</span>
              </button>
              <button type="button" onclick="openFolderModal('${sub.id}', '${folder.id}')" title="Modifica" class="btn btn-ghost" style="padding:4px 6px;font-size:12px;">⋯</button>
            </div>`;
        }).join('')}
      </div>` : '';

    return `
      <div>
        <div class="folder-row" style="${active ? `background:${folder.color}1e;font-weight:700;` : ''}">
          <button type="button" onclick="toggleFolderExpand('${folder.id}')" aria-label="Espandi" style="padding:6px 4px;color:var(--muted-foreground);font-size:12px;opacity:${subs.length ? 1 : 0.25};">
            ${expanded && subs.length ? '▾' : '▸'}
          </button>
          <button type="button" onclick="selectView('folder:${folder.id}')" class="folder-row-btn">
            <span class="nav-item-left">
              <span class="folder-icon-box" style="background:${folder.color}24;color:${folder.color};">${folder.icon || '📁'}</span>
              <span class="truncate">${escapeHtml(folder.name)}</span>
            </span>
            <span class="tabular" style="font-size:12px;color:var(--muted-foreground);">${total}</span>
          </button>
          <div class="folder-row-actions">
            <button type="button" onclick="openFolderModal(null, '${folder.id}')" title="Nuova sotto-cartella" class="btn btn-ghost" style="padding:4px 6px;font-size:13px;">+</button>
            <button type="button" onclick="openFolderModal('${folder.id}', null)" title="Modifica cartella" class="btn btn-ghost" style="padding:4px 6px;font-size:12px;">⋯</button>
          </div>
        </div>
        ${subsHtml}
      </div>`;
  }).join('');

  const monthCounts = {};
  db.notes.forEach(n => { const mk = getMonthKey(n.createdAt); monthCounts[mk] = (monthCounts[mk] || 0) + 1; });
  const months = Object.keys(monthCounts).sort((a, b) => b.localeCompare(a));
  document.getElementById('month-archive-nav').innerHTML = months.map(mk => `
    <button type="button" onclick="selectView('month:${mk}')" class="nav-item ${ui.activeView === `month:${mk}` ? 'active' : ''}">
      <span class="truncate">${formatMonthLabel(mk)}</span>
      <span class="tabular" style="font-size:12px;">${monthCounts[mk]}</span>
    </button>`).join('');
}

// =========================================================================
// RENDER: CATALOG LIST & COMPACT DOCUMENT INDEX
// =========================================================================
function setListViewMode(mode) {
  ui.listViewMode = mode === 'cards' ? 'cards' : 'compact';
  try { localStorage.setItem('folio_list_view', ui.listViewMode); } catch (e) {}
  renderNotesList();
}

function toggleQuickSort() {
  ui.sortBy = ui.sortBy === 'title' ? 'newest' : 'title';
  document.getElementById('sort-by-select').value = ui.sortBy;
  renderNotesList();
}

function showAllAndKeepSearch() {
  ui.activeView = 'all';
  ui.typeFilter = 'all';
  ui.datePreset = 'all';
  ui.dateFrom = '';
  ui.dateTo = '';
  document.getElementById('type-filter-select').value = 'all';
  document.getElementById('date-preset-select').value = 'all';
  document.getElementById('custom-date-range').classList.add('hidden');
  renderAll();
}

function renderQuickFilterBar() {
  const baseNotes = getBaseViewNotes();
  const counts = {
    all: baseNotes.length,
    documento: baseNotes.filter(n => n.type === 'documento').length,
    articolo: baseNotes.filter(n => n.type === 'articolo').length,
    appunto: baseNotes.filter(n => n.type === 'appunto').length
  };
  const items = [
    { id: 'all', label: 'Tutti', count: counts.all },
    { id: 'documento', label: 'Doc', count: counts.documento },
    { id: 'articolo', label: 'Articoli', count: counts.articolo },
    { id: 'appunto', label: 'Appunti', count: counts.appunto }
  ];
  document.getElementById('quick-type-pills').innerHTML = items.map(item => `
    <button type="button" onclick="setTypeFilter('${item.id}')" class="quick-pill ${ui.typeFilter === item.id ? 'active' : ''}">
      <span>${item.label}</span>
      <span class="quick-pill-count tabular">${item.count}</span>
    </button>`).join('');

  const sortBtn = document.getElementById('quick-sort-btn');
  sortBtn.textContent = ui.sortBy === 'title' ? 'A–Z' : 'Recenti';
  document.getElementById('view-compact-btn').classList.toggle('active', ui.listViewMode === 'compact');
  document.getElementById('view-cards-btn').classList.toggle('active', ui.listViewMode === 'cards');
}

function renderNoteItemHtml(note, compact) {
  const fp = getFolderPath(note.folderId);
  const selected = note.id === ui.selectedNoteId;
  const recall = getRecallStatus(note.recallDate);
  const q = ui.quickSearch.trim();

  if (compact) {
    const titleMatched = q && normalizeSearchText(note.title || '').includes(normalizeSearchText(q));
    const matchSnippet = q && !titleMatched ? extractMatchSnippet(note.content, q, 95) : '';
    return `
      <div role="button" tabindex="0" onclick="selectNote('${note.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectNote('${note.id}');}" class="doc-row ${selected ? 'selected' : ''}">
        <span class="doc-row-stripe" style="background:${fp.color};"></span>
        <div class="doc-row-main">
          <div class="doc-row-title-line">
            <span class="doc-row-title truncate">${highlightTextHtml(note.title || 'Senza titolo', ui.quickSearch)}</span>
            ${note.pinned ? `<span style="color:var(--warning);flex-shrink:0;" title="In evidenza">★</span>` : ''}
          </div>
          <div class="doc-row-meta">
            <span class="doc-row-folder truncate" style="color:${fp.color};">
              <span class="color-dot" style="width:6px;height:6px;background:${fp.color};"></span>
              <span class="truncate">${escapeHtml(fp.shortLabel)}</span>
            </span>
            <span>·</span>
            <span class="mono truncate">${note.recallAlias ? '@' + escapeHtml(note.recallAlias) : escapeHtml(note.refCode)}</span>
            ${recall ? `<span class="status-pill ${recall.cls}" style="padding:1px 6px;font-size:10.5px;">${recall.shortLabel}</span>` : ''}
          </div>
          ${matchSnippet ? `<div class="doc-row-match-snippet truncate">${highlightTextHtml(matchSnippet, ui.quickSearch)}</div>` : ''}
        </div>
        <div class="doc-row-right tabular">
          <span>${formatShortDate(note.createdAt)}</span>
          <span class="doc-row-type">${TYPE_LABELS[note.type] || 'Appunto'}</span>
        </div>
      </div>`;
  }

  const snippet = extractMatchSnippet(note.content, ui.quickSearch, 110);
  return `
    <div role="button" tabindex="0" onclick="selectNote('${note.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectNote('${note.id}');}" class="note-card ${selected ? 'selected' : ''}">
      <span class="note-card-stripe" style="background:${fp.color};"></span>
      <div class="note-card-top">
        <span class="topic-pill truncate" style="background:${fp.color}1e;color:${fp.color};">
          <span class="color-dot" style="width:7px;height:7px;background:${fp.color};"></span>
          <span class="truncate">${escapeHtml(fp.shortLabel)}</span>
        </span>
        <span class="tabular" style="color:var(--muted-foreground);flex-shrink:0;">${formatShortDateTime(note.createdAt)}</span>
      </div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
        <h3 class="note-card-title line-clamp-2">${highlightTextHtml(note.title || 'Senza titolo', ui.quickSearch)}</h3>
        ${note.pinned ? `<span style="color:var(--warning);flex-shrink:0;">★</span>` : ''}
      </div>
      <p class="note-card-snippet line-clamp-2">${highlightTextHtml(snippet || 'Appunto vuoto...', ui.quickSearch)}</p>
      <div class="note-card-footer">
        <span class="mini-tag">${TYPE_LABELS[note.type] || 'Appunto'}</span>
        <span class="mono" style="color:var(--muted-foreground);">${escapeHtml(note.refCode)}</span>
        ${recall ? `<span class="status-pill ${recall.cls}" style="margin-left:auto;">${recall.label}</span>` : ''}
      </div>
    </div>`;
}

function renderNotesList() {
  renderQuickFilterBar();

  const notes = getFilteredNotes();
  const fallbackMatches = getArchiveFallbackMatches(new Set(notes.map(n => n.id)));
  const titleEl = document.getElementById('active-view-title');
  const dotEl = document.getElementById('active-view-dot');
  const subBar = document.getElementById('subfolder-pills-bar');

  document.getElementById('active-view-count').textContent = notes.length;
  dotEl.classList.add('hidden');
  subBar.classList.add('hidden');

  if (ui.activeView === 'all') titleEl.textContent = 'Documenti';
  else if (ui.activeView === 'chronological') titleEl.textContent = 'Catalogo Cronologico';
  else if (ui.activeView === 'recalls') titleEl.textContent = 'Richiami & Scadenze';
  else if (ui.activeView === 'pinned') titleEl.textContent = 'In Evidenza';
  else if (ui.activeView === 'recent') titleEl.textContent = 'Richiamati di Recente';
  else if (ui.activeView.startsWith('month:')) titleEl.textContent = formatMonthLabel(ui.activeView.slice(6));
  else if (ui.activeView.startsWith('folder:')) {
    const fid = ui.activeView.slice(7);
    const fp = getFolderPath(fid);
    titleEl.textContent = fp.label;
    dotEl.style.background = fp.color;
    dotEl.classList.remove('hidden');

    const subs = db.folders.filter(f => f.parentId === fid);
    if (subs.length) {
      subBar.classList.remove('hidden');
      subBar.innerHTML = `<div class="subfolder-strip-inner">
        <span style="color:var(--muted-foreground);">Sotto-cartelle:</span>
        ${subs.map(s => `
          <button type="button" onclick="selectView('folder:${s.id}')" class="topic-pill" style="background:${s.color}20;color:${s.color};">
            <span class="color-dot" style="width:7px;height:7px;background:${s.color};"></span>
            <span>${escapeHtml(s.name)} (${countNotesInFolder(s.id, false)})</span>
          </button>`).join('')}
        <button type="button" onclick="openFolderModal(null, '${fid}')" class="btn" style="padding:3px 9px;border-style:dashed;">+ Nuova</button>
      </div>`;
    }
  }

  const hasFilters = ui.typeFilter !== 'all' || ui.datePreset !== 'all' || ui.groupBy !== 'date' || ui.sortBy !== 'newest';
  document.getElementById('active-filter-indicator').classList.toggle('hidden', !hasFilters);

  const compact = ui.listViewMode === 'compact';
  const container = document.getElementById('notes-list-container');
  container.classList.toggle('compact-mode', compact);

  if (!notes.length && !fallbackMatches.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div style="font-size:28px;">🗂️</div>
        <strong style="font-size:14px;">Nessun elemento trovato</strong>
        <p style="margin:0;font-size:12px;color:var(--muted-foreground);">Cambia filtro oppure aggiungi un nuovo appunto o documento.</p>
        <div style="display:flex;gap:8px;margin-top:6px;">
          ${ui.quickSearch.trim() || hasFilters || ui.activeView !== 'all' ? `<button type="button" onclick="clearQuickSearch();selectView('all');resetAllFilters();" class="btn">Mostra tutti (${db.notes.length})</button>` : ''}
          <button type="button" onclick="createNewNote()" class="btn btn-primary">+ Nuovo</button>
          <button type="button" onclick="openPasteModal()" class="btn">Incolla Doc</button>
        </div>
      </div>`;
    return;
  }

  const effectiveGroup = ui.activeView === 'chronological'
    ? 'date'
    : (ui.sortBy === 'title' ? 'none' : ui.groupBy);

  const groups = [];
  const gMap = new Map();

  notes.forEach(note => {
    let key = 'all', label = '', color = null;
    if (effectiveGroup === 'date') { label = getDateGroupLabel(note.createdAt); key = label; }
    else if (effectiveGroup === 'folder') {
      const fp = getFolderPath(note.folderId);
      label = fp.label; color = fp.color; key = note.folderId || 'none';
    }
    if (!gMap.has(key)) { const g = { key, label, color, items: [] }; gMap.set(key, g); groups.push(g); }
    gMap.get(key).items.push(note);
  });

  let html = groups.map(group => {
    const header = group.label ? `
      <div class="group-header">
        <span style="display:flex;align-items:center;gap:6px;">
          ${group.color ? `<span class="color-dot" style="background:${group.color};"></span>` : ''}
          <span>${escapeHtml(group.label)}</span>
        </span>
        <span class="tabular">${group.items.length}</span>
      </div>` : '';

    const itemsHtml = group.items.map(note => renderNoteItemHtml(note, compact)).join('');
    return `<div class="group-block">${header}${itemsHtml}</div>`;
  }).join('');

  if (fallbackMatches.length) {
    const banner = !notes.length
      ? `<div class="global-search-banner">
           <span>Trovati <strong>${fallbackMatches.length}</strong> documenti in tutto l'archivio</span>
           <button type="button" onclick="showAllAndKeepSearch()" class="btn" style="padding:3px 8px;">Mostra tutto</button>
         </div>`
      : `<div class="group-header">
           <span>Altri risultati in tutto l'archivio</span>
           <span class="tabular">${fallbackMatches.length}</span>
         </div>`;
    html += `<div class="group-block">${banner}${fallbackMatches.map(note => renderNoteItemHtml(note, compact)).join('')}</div>`;
  }

  container.innerHTML = html;
}

// =========================================================================
// RENDER: DETAIL PANE
// =========================================================================
function populateFolderSelect(selectEl, selectedId) {
  const roots = db.folders.filter(f => !f.parentId);
  let opts = `<option value="">Senza cartella</option>`;
  roots.forEach(r => {
    opts += `<option value="${r.id}" ${r.id === selectedId ? 'selected' : ''}>${escapeHtml(r.icon || '📁')} ${escapeHtml(r.name)}</option>`;
    db.folders.filter(s => s.parentId === r.id).forEach(s => {
      opts += `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>&nbsp;&nbsp;↳ ${escapeHtml(r.name)} › ${escapeHtml(s.name)}</option>`;
    });
  });
  selectEl.innerHTML = opts;
}

function renderDetailPane() {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  const emptyEl = document.getElementById('empty-detail-state');
  const wsEl = document.getElementById('active-note-workspace');

  if (!note) {
    emptyEl.classList.remove('hidden');
    wsEl.classList.add('hidden');
    return;
  }
  emptyEl.classList.add('hidden');
  wsEl.classList.remove('hidden');

  const fp = getFolderPath(note.folderId);
  populateFolderSelect(document.getElementById('detail-folder-select'), note.folderId);
  document.getElementById('detail-folder-dot').style.background = fp.color;
  document.getElementById('detail-type-select').value = note.type || 'appunto';

  document.getElementById('mode-read-btn').classList.toggle('active', ui.editorMode === 'read');
  document.getElementById('mode-edit-btn').classList.toggle('active', ui.editorMode === 'edit');

  const pinBtn = document.getElementById('btn-pin-note');
  pinBtn.style.color = note.pinned ? 'var(--warning)' : '';
  pinBtn.querySelector('svg').setAttribute('fill', note.pinned ? 'currentColor' : 'none');

  document.getElementById('recall-date-input').value = note.recallDate || '';
  document.getElementById('recall-alias-input').value = note.recallAlias || '';

  const metaFolder = document.getElementById('meta-folder-badge');
  metaFolder.style.background = `${fp.color}1e`;
  metaFolder.style.color = fp.color;
  metaFolder.innerHTML = `<span class="color-dot" style="width:7px;height:7px;background:${fp.color};"></span><span>${escapeHtml(fp.label)}</span>`;

  document.getElementById('meta-ref-badge').textContent = note.recallAlias ? `@${note.recallAlias} · ${note.refCode}` : `@${note.refCode}`;
  document.getElementById('meta-created-date').textContent = `Inserito il ${formatFullDateTime(note.createdAt)}`;

  const recallPill = document.getElementById('meta-recall-pill');
  const rStatus = getRecallStatus(note.recallDate);
  if (rStatus) {
    recallPill.className = `status-pill ${rStatus.cls}`;
    recallPill.textContent = rStatus.label;
  } else {
    recallPill.className = 'status-pill hidden';
  }

  const titleEl = document.getElementById('note-title-input');
  if (document.activeElement !== titleEl) titleEl.value = note.title || '';

  const srcEl = document.getElementById('note-source-input');
  if (document.activeElement !== srcEl) srcEl.value = note.sourceUrl || '';

  const srcLink = document.getElementById('note-source-link');
  if (note.sourceUrl && /^https?:\/\//i.test(note.sourceUrl.trim())) {
    srcLink.href = note.sourceUrl.trim();
    srcLink.classList.remove('hidden');
  } else {
    srcLink.classList.add('hidden');
  }

  renderNoteTags(note);

  const words = stripMarkdown(note.content).split(/\s+/).filter(Boolean).length;
  const readMin = Math.max(1, Math.ceil(words / 210));
  document.getElementById('reading-stats').innerHTML = `<span>${words} parole</span><span>·</span><span>~${readMin} min lettura</span>`;

  const editorEl = document.getElementById('note-content-editor');
  const readerEl = document.getElementById('note-content-reader');
  const toolbarEl = document.getElementById('editor-format-toolbar');
  const stripEl = document.getElementById('reader-utility-strip');

  if (ui.editorMode === 'edit') {
    toolbarEl.classList.remove('hidden');
    editorEl.classList.remove('hidden');
    readerEl.classList.add('hidden');
    stripEl.classList.add('hidden');
    if (document.activeElement !== editorEl) editorEl.value = note.content || '';
  } else {
    toolbarEl.classList.add('hidden');
    editorEl.classList.add('hidden');
    readerEl.classList.remove('hidden');
    stripEl.classList.remove('hidden');
    readerEl.innerHTML = renderMarkdownToHtml(note.content, ui.inDocQuery || ui.quickSearch);
    updateInDocMatchHighlight();
  }
}

function renderNoteTags(note) {
  const wrap = document.getElementById('note-tags-container');
  wrap.innerHTML = `
    ${(note.tags || []).map(t => `
      <span class="tag-chip">
        <span>#${escapeHtml(t)}</span>
        <button type="button" onclick="removeTagFromNote('${escapeHtml(t)}')" style="color:var(--muted-foreground);">×</button>
      </span>`).join('')}
    <input type="text" placeholder="+ tag" onkeydown="handleAddTagKeydown(event)" class="tag-add-input" />`;
}

// =========================================================================
// NAVIGATION & RESPONSIVE MASTER-DETAIL
// =========================================================================
function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('mobile-drawer-overlay').classList.remove('hidden');
}
function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('mobile-drawer-overlay').classList.add('hidden');
}
document.getElementById('mobile-menu-btn').addEventListener('click', openMobileSidebar);

function showMobileDetail() {
  if (window.innerWidth < 1024) {
    document.getElementById('list-pane').classList.add('mobile-hidden');
    document.getElementById('detail-pane').classList.remove('mobile-hidden');
  }
}
function showMobileList() {
  if (window.innerWidth < 1024) {
    document.getElementById('list-pane').classList.remove('mobile-hidden');
    document.getElementById('detail-pane').classList.add('mobile-hidden');
  }
}

function selectView(viewId) {
  ui.activeView = viewId;
  if (viewId === 'chronological') {
    ui.groupBy = 'date';
    document.getElementById('group-by-select').value = 'date';
  }
  closeMobileSidebar();
  showMobileList();
  renderAll();
}

function toggleFolderExpand(folderId) {
  db.expandedFolders[folderId] = db.expandedFolders[folderId] === false ? true : false;
  saveState();
  renderSidebar();
}

function selectNote(noteId, jumpQuery = '') {
  ui.selectedNoteId = noteId;
  db.recentIds = [noteId, ...db.recentIds.filter(id => id !== noteId)].slice(0, 15);
  saveState();
  if (jumpQuery) {
    ui.editorMode = 'read';
    ui.inDocQuery = jumpQuery;
    ui.inDocMatchIdx = 0;
    document.getElementById('in-doc-find-bar').classList.remove('hidden');
    document.getElementById('in-doc-find-input').value = jumpQuery;
  } else {
    ui.inDocQuery = '';
    document.getElementById('in-doc-find-bar').classList.add('hidden');
  }
  renderAll();
  showMobileDetail();
}

// =========================================================================
// NOTE CRUD
// =========================================================================
function generateRefCode() {
  const code = `REF-${String(db.nextRefNumber).padStart(3, '0')}`;
  db.nextRefNumber += 1;
  return code;
}

function createNewNote() {
  let defaultFolder = db.folders[0]?.id || '';
  if (ui.activeView.startsWith('folder:')) defaultFolder = ui.activeView.slice(7);
  const now = new Date().toISOString();
  const note = {
    id: 'n-' + Date.now(),
    refCode: generateRefCode(),
    recallAlias: '',
    title: '',
    type: 'appunto',
    folderId: defaultFolder,
    sourceUrl: '',
    tags: [],
    pinned: false,
    recallDate: '',
    createdAt: now,
    updatedAt: now,
    content: ''
  };
  db.notes.unshift(note);
  saveState();
  ui.editorMode = 'edit';
  selectNote(note.id);
  closeMobileSidebar();
  setTimeout(() => document.getElementById('note-title-input').focus(), 40);
  showToast(`Nuovo appunto creato (${note.refCode})`);
}

function onEditNoteField(field, value) {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note[field] = value;
  note.updatedAt = new Date().toISOString();
  saveState();
  const ind = document.getElementById('save-status-indicator');
  ind.style.opacity = '1';
  clearTimeout(window._saveTimer);
  window._saveTimer = setTimeout(() => { ind.style.opacity = '0'; }, 1200);
  renderNotesList();
  if (field === 'sourceUrl') {
    const link = document.getElementById('note-source-link');
    if (value && /^https?:\/\//i.test(value.trim())) {
      link.href = value.trim();
      link.classList.remove('hidden');
    } else link.classList.add('hidden');
  }
}

function updateNoteFolder(folderId) {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note.folderId = folderId;
  note.updatedAt = new Date().toISOString();
  saveState();
  renderAll();
  showToast(`Spostato in "${getFolderPath(folderId).label}"`);
}

function updateNoteType(type) {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note.type = type;
  note.updatedAt = new Date().toISOString();
  saveState();
  renderNotesList();
}

function setEditorMode(mode) {
  ui.editorMode = mode;
  renderDetailPane();
  if (mode === 'edit') setTimeout(() => document.getElementById('note-content-editor').focus(), 30);
}

function togglePinCurrentNote() {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note.pinned = !note.pinned;
  saveState();
  renderAll();
  showToast(note.pinned ? 'Fissato in evidenza' : 'Rimosso da In evidenza');
}

function handleAddTagKeydown(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const raw = e.target.value.replace(/^#/, '').trim().toLowerCase();
    if (!raw) return;
    const note = db.notes.find(n => n.id === ui.selectedNoteId);
    if (!note) return;
    note.tags = note.tags || [];
    if (!note.tags.includes(raw)) {
      note.tags.push(raw);
      saveState();
      renderNoteTags(note);
      renderNotesList();
    }
    e.target.value = '';
  }
}

function removeTagFromNote(tag) {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note.tags = (note.tags || []).filter(t => t !== tag);
  saveState();
  renderNoteTags(note);
  renderNotesList();
}

function insertFormatting(prefix, suffix) {
  const ta = document.getElementById('note-content-editor');
  const start = ta.selectionStart, end = ta.selectionEnd;
  const sel = ta.value.slice(start, end) || 'testo';
  ta.value = ta.value.slice(0, start) + prefix + sel + suffix + ta.value.slice(end);
  ta.focus();
  ta.setSelectionRange(start + prefix.length, start + prefix.length + sel.length);
  onEditNoteField('content', ta.value);
}

function appendFileIntoCurrentNote(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let text = String(reader.result || '');
    if (file.name.endsWith('.html')) text = htmlToCleanMarkdown(text);
    const note = db.notes.find(n => n.id === ui.selectedNoteId);
    if (!note) return;
    if (!note.title) note.title = file.name.replace(/\.[^.]+$/, '');
    note.content = (note.content ? note.content + '\n\n' : '') + text;
    note.updatedAt = new Date().toISOString();
    saveState();
    renderAll();
    showToast(`Importato da ${file.name}`);
  };
  reader.readAsText(file);
  event.target.value = '';
}

function toggleRecallBar(force) {
  const bar = document.getElementById('recall-config-bar');
  const show = typeof force === 'boolean' ? force : bar.classList.contains('hidden');
  bar.classList.toggle('hidden', !show);
}

function updateRecallDate(val) {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note.recallDate = val;
  note.updatedAt = new Date().toISOString();
  saveState();
  renderAll();
  showToast(val ? `Richiamo impostato per ${formatIsoDay(val)}` : 'Promemoria rimosso');
}

function setRecallPreset(days) {
  const dStr = dateOffsetStr(days);
  document.getElementById('recall-date-input').value = dStr;
  updateRecallDate(dStr);
}

function updateRecallAlias(val) {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  note.recallAlias = val.toLowerCase().replace(/[^a-z0-9-_]/g, '-').replace(/-+/g, '-');
  saveState();
  document.getElementById('meta-ref-badge').textContent = note.recallAlias ? `@${note.recallAlias} · ${note.refCode}` : `@${note.refCode}`;
}

function copyRecallCode() {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  const code = note.recallAlias ? `@${note.recallAlias}` : `@${note.refCode}`;
  navigator.clipboard?.writeText(code).then(() => showToast(`Copiato ${code}`)).catch(() => showToast(code));
}

function copyCurrentNoteMarkdown() {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  navigator.clipboard?.writeText(`# ${note.title || 'Senza titolo'}\n\n${note.content || ''}`)
    .then(() => showToast('Appunto copiato!'))
    .catch(() => showToast('Copia non disponibile'));
}

function downloadCurrentNoteMd() {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  const fp = getFolderPath(note.folderId);
  const md = [
    `# ${note.title || 'Senza titolo'}`,
    '',
    `- **Codice Richiamo**: @${note.refCode}${note.recallAlias ? ` (@${note.recallAlias})` : ''}`,
    `- **Cartella**: ${fp.label}`,
    `- **Inserito il**: ${formatFullDateTime(note.createdAt)}`,
    note.sourceUrl ? `- **Fonte**: ${note.sourceUrl}` : null,
    note.tags?.length ? `- **Tag**: ${note.tags.map(t => '#' + t).join(' ')}` : null,
    '', '---', '', note.content || ''
  ].filter(x => x !== null).join('\n');
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(note.title || note.refCode).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}.md`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Markdown scaricato');
}

function openDeleteNoteConfirm() {
  const note = db.notes.find(n => n.id === ui.selectedNoteId);
  if (!note) return;
  openConfirmModal(
    'Elimina elemento',
    `Vuoi eliminare definitivamente "${note.title || 'Senza titolo'}" (${note.refCode})?`,
    () => {
      db.notes = db.notes.filter(n => n.id !== note.id);
      db.recentIds = db.recentIds.filter(id => id !== note.id);
      ui.selectedNoteId = getFilteredNotes()[0]?.id || db.notes[0]?.id || null;
      saveState();
      renderAll();
      showMobileList();
      showToast('Elemento eliminato');
    }
  );
}

// =========================================================================
// IN-DOC FIND
// =========================================================================
function openInDocFind() {
  if (ui.editorMode !== 'read') setEditorMode('read');
  document.getElementById('in-doc-find-bar').classList.remove('hidden');
  const inp = document.getElementById('in-doc-find-input');
  inp.focus();
  inp.select();
}
function closeInDocFind() {
  ui.inDocQuery = '';
  document.getElementById('in-doc-find-bar').classList.add('hidden');
  renderDetailPane();
}
function updateInDocFind(val) {
  ui.inDocQuery = val;
  ui.inDocMatchIdx = 0;
  renderDetailPane();
}
function updateInDocMatchHighlight() {
  const marks = Array.from(document.querySelectorAll('#note-content-reader mark.folio-mark'));
  const countEl = document.getElementById('in-doc-match-count');
  if (!ui.inDocQuery.trim()) { countEl.textContent = ''; return; }
  if (!marks.length) { countEl.textContent = '0 risultati'; return; }
  ui.inDocMatchIdx = ((ui.inDocMatchIdx % marks.length) + marks.length) % marks.length;
  marks.forEach((m, i) => { m.className = i === ui.inDocMatchIdx ? 'folio-mark-active' : 'folio-mark'; });
  countEl.textContent = `${ui.inDocMatchIdx + 1}/${marks.length}`;
  marks[ui.inDocMatchIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function stepInDocMatch(delta) {
  ui.inDocMatchIdx += delta;
  updateInDocMatchHighlight();
}

// =========================================================================
// INLINE FILTERS
// =========================================================================
function toggleFilterPanel() { document.getElementById('filter-panel').classList.toggle('hidden'); }
function onQuickSearch(val) {
  ui.quickSearch = val;
  document.getElementById('clear-search-btn').classList.toggle('hidden', !val);
  renderNotesList();
  if (ui.editorMode === 'read') renderDetailPane();
}
function clearQuickSearch() {
  ui.quickSearch = '';
  document.getElementById('quick-search-input').value = '';
  document.getElementById('clear-search-btn').classList.add('hidden');
  renderNotesList();
  if (ui.editorMode === 'read') renderDetailPane();
}
function setGroupBy(v) { ui.groupBy = v; renderNotesList(); }
function setSortBy(v) { ui.sortBy = v; renderNotesList(); }
function setTypeFilter(v) {
  ui.typeFilter = v;
  const sel = document.getElementById('type-filter-select');
  if (sel) sel.value = v;
  renderNotesList();
}
function setDatePreset(v) {
  ui.datePreset = v;
  document.getElementById('custom-date-range').classList.toggle('hidden', v !== 'custom');
  renderNotesList();
}
function setCustomDateRange() {
  ui.dateFrom = document.getElementById('date-from-input').value;
  ui.dateTo = document.getElementById('date-to-input').value;
  renderNotesList();
}
function resetAllFilters() {
  ui.groupBy = 'date'; ui.sortBy = 'newest'; ui.typeFilter = 'all'; ui.datePreset = 'all'; ui.dateFrom = ''; ui.dateTo = '';
  document.getElementById('group-by-select').value = 'date';
  document.getElementById('sort-by-select').value = 'newest';
  document.getElementById('type-filter-select').value = 'all';
  document.getElementById('date-preset-select').value = 'all';
  document.getElementById('custom-date-range').classList.add('hidden');
  renderNotesList();
}

// =========================================================================
// RECALL COMMAND PALETTE (⌘K)
// =========================================================================
let currentRecallMatches = [];

function openRecallModal() {
  closeMobileSidebar();
  document.getElementById('recall-modal').classList.remove('hidden');
  ui.recallSelectedIdx = 0;
  const inp = document.getElementById('recall-search-input');
  inp.focus();
  inp.select();
  renderRecallFacets();
  renderSavedSearches();
  renderRecallResults();
}
function closeRecallModal() { document.getElementById('recall-modal').classList.add('hidden'); }

function clearRecallSearch() {
  const inp = document.getElementById('recall-search-input');
  inp.value = '';
  inp.focus();
  ui.recallSelectedIdx = 0;
  renderRecallResults();
}

function setRecallFacet(kind, val) {
  if (kind === 'type') ui.recallFacetType = val;
  if (kind === 'folder') ui.recallFacetFolder = val;
  if (kind === 'status') ui.recallFacetStatus = val;
  if (kind === 'sort') ui.recallSortBy = val;
  ui.recallSelectedIdx = 0;
  renderRecallFacets();
  renderRecallResults();
}

function renderRecallFacets() {
  const types = [
    { id: 'all', label: `Tutti (${db.notes.length})` },
    { id: 'documento', label: `Documenti (${db.notes.filter(n => n.type === 'documento').length})` },
    { id: 'articolo', label: `Articoli (${db.notes.filter(n => n.type === 'articolo').length})` },
    { id: 'appunto', label: `Appunti (${db.notes.filter(n => n.type === 'appunto').length})` }
  ];
  const sorts = [
    { id: 'newest', label: 'Più recenti' },
    { id: 'title', label: 'Elenco A–Z' }
  ];
  const statuses = [
    { id: 'all', label: 'Ogni stato' },
    { id: 'recall', label: 'Con richiamo' },
    { id: 'pinned', label: 'In evidenza' }
  ];
  document.getElementById('recall-facets-bar').innerHTML = `
    ${types.map(t => `<button type="button" onclick="setRecallFacet('type','${t.id}')" class="facet-pill ${ui.recallFacetType === t.id ? 'active' : ''}">${t.label}</button>`).join('')}
    ${sorts.map(s => `<button type="button" onclick="setRecallFacet('sort','${s.id}')" class="facet-pill ${ui.recallSortBy === s.id ? 'active' : ''}">${s.label}</button>`).join('')}
    ${statuses.map(s => `<button type="button" onclick="setRecallFacet('status','${s.id}')" class="facet-pill ${ui.recallFacetStatus === s.id ? 'active' : ''}">${s.label}</button>`).join('')}
    <select onchange="setRecallFacet('folder', this.value)" class="select" style="width:auto;padding:4px 8px;font-size:12px;border-radius:999px;">
      <option value="all" ${ui.recallFacetFolder === 'all' ? 'selected' : ''}>Tutte le cartelle</option>
      ${db.folders.map(f => {
        const p = f.parentId ? getFolderById(f.parentId) : null;
        return `<option value="${f.id}" ${ui.recallFacetFolder === f.id ? 'selected' : ''}>${escapeHtml(p ? `${p.name} › ${f.name}` : f.name)}</option>`;
      }).join('')}
    </select>`;
}

function renderSavedSearches() {
  const bar = document.getElementById('saved-searches-bar');
  if (!db.savedSearches.length) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  bar.innerHTML = `<span style="font-size:12px;color:var(--muted-foreground);">Salvate:</span>` +
    db.savedSearches.map(sq => `
      <span class="tag-chip">
        <button type="button" onclick="applySavedSearch('${sq.id}')" style="font-weight:600;">${escapeHtml(sq.label)}</button>
        <button type="button" onclick="deleteSavedSearch('${sq.id}')" style="color:var(--muted-foreground);">×</button>
      </span>`).join('');
}

function saveCurrentRecallQuery() {
  const q = document.getElementById('recall-search-input').value.trim();
  if (!q) return;
  db.savedSearches.unshift({ id: 'sq-' + Date.now(), label: q.slice(0, 24), query: q, type: ui.recallFacetType });
  db.savedSearches = db.savedSearches.slice(0, 8);
  saveState();
  renderSavedSearches();
  showToast('Ricerca salvata');
}

function applySavedSearch(id) {
  const sq = db.savedSearches.find(s => s.id === id);
  if (!sq) return;
  document.getElementById('recall-search-input').value = sq.query;
  ui.recallFacetType = sq.type || 'all';
  renderRecallFacets();
  renderRecallResults();
}
function deleteSavedSearch(id) {
  db.savedSearches = db.savedSearches.filter(s => s.id !== id);
  saveState();
  renderSavedSearches();
}

function renderRecallResults() {
  const q = document.getElementById('recall-search-input').value.trim();
  document.getElementById('save-query-btn').classList.toggle('hidden', q.length < 2);
  document.getElementById('clear-recall-search-btn').classList.toggle('hidden', !q);

  let matches = [...db.notes];
  if (ui.recallFacetType !== 'all') matches = matches.filter(n => n.type === ui.recallFacetType);
  if (ui.recallFacetStatus === 'recall') matches = matches.filter(n => Boolean(n.recallDate));
  if (ui.recallFacetStatus === 'pinned') matches = matches.filter(n => n.pinned);
  if (ui.recallFacetFolder !== 'all') {
    const allowed = new Set([ui.recallFacetFolder, ...getSubfolderIds(ui.recallFacetFolder)]);
    matches = matches.filter(n => allowed.has(n.folderId));
  }

  if (q) {
    matches = matches.filter(n => noteMatchesQuery(n, q));
    const ql = normalizeSearchText(q);
    matches.sort((a, b) => {
      if (ui.recallSortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '', 'it', { sensitivity: 'base' });
      }
      const score = n => {
        let s = 0;
        if (normalizeSearchText('@' + n.refCode).includes(ql) || normalizeSearchText('@' + (n.recallAlias || '')).includes(ql)) s += 100;
        if (normalizeSearchText(n.title || '').includes(ql)) s += 50;
        if ((n.tags || []).some(t => normalizeSearchText(t).includes(ql))) s += 30;
        if (n.pinned) s += 10;
        return s;
      };
      return score(b) - score(a) || (new Date(b.createdAt) - new Date(a.createdAt));
    });
  } else if (ui.recallSortBy === 'title') {
    matches.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'it', { sensitivity: 'base' }));
  } else {
    matches.sort((a, b) => (new Date(b.createdAt) - new Date(a.createdAt)));
  }

  currentRecallMatches = matches;
  if (ui.recallSelectedIdx >= matches.length) ui.recallSelectedIdx = 0;
  document.getElementById('recall-results-summary').textContent = q
    ? `${matches.length} di ${db.notes.length} documenti`
    : `${matches.length} documenti inseriti`;

  const listEl = document.getElementById('recall-results-list');
  if (!matches.length) {
    listEl.innerHTML = `<div style="padding:28px 12px;text-align:center;font-size:13px;color:var(--muted-foreground);">Nessun risultato per "${escapeHtml(q)}"</div>`;
    return;
  }

  listEl.innerHTML = matches.map((note, idx) => {
    const fp = getFolderPath(note.folderId);
    const recall = getRecallStatus(note.recallDate);
    const snippet = extractMatchSnippet(note.content, q, 130);
    return `
      <button type="button" onclick="jumpToRecalledNote('${note.id}')" class="recall-item ${idx === ui.recallSelectedIdx ? 'active' : ''}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span class="topic-pill" style="background:${fp.color}20;color:${fp.color};">
              <span class="color-dot" style="width:7px;height:7px;background:${fp.color};"></span>
              <span>${escapeHtml(fp.label)}</span>
            </span>
            <span class="mini-tag" style="padding:0 6px;font-size:11px;">${TYPE_LABELS[note.type] || 'Appunto'}</span>
            <span class="mono truncate" style="color:var(--muted-foreground);">${note.recallAlias ? '@' + escapeHtml(note.recallAlias) : '@' + escapeHtml(note.refCode)}</span>
          </div>
          <span class="tabular" style="color:var(--muted-foreground);flex-shrink:0;">${formatShortDateTime(note.createdAt)}</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;font-weight:700;">
          <span class="truncate">${highlightTextHtml(note.title || 'Senza titolo', q)}</span>
          ${recall ? `<span class="status-pill ${recall.cls}" style="flex-shrink:0;">${recall.label}</span>` : ''}
        </div>
        ${q ? `<div class="line-clamp-2" style="font-size:12px;color:var(--muted-foreground);">${highlightTextHtml(snippet, q)}</div>` : ''}
      </button>`;
  }).join('');
}

function handleRecallKeydown(e) {
  if (e.key === 'ArrowDown' && currentRecallMatches.length) {
    e.preventDefault();
    ui.recallSelectedIdx = (ui.recallSelectedIdx + 1) % currentRecallMatches.length;
    renderRecallResults();
  } else if (e.key === 'ArrowUp' && currentRecallMatches.length) {
    e.preventDefault();
    ui.recallSelectedIdx = (ui.recallSelectedIdx - 1 + currentRecallMatches.length) % currentRecallMatches.length;
    renderRecallResults();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const chosen = currentRecallMatches[ui.recallSelectedIdx];
    if (chosen) jumpToRecalledNote(chosen.id);
  } else if (e.key === 'Escape') {
    closeRecallModal();
  }
}

function jumpToRecalledNote(noteId) {
  const q = document.getElementById('recall-search-input').value.trim();
  closeRecallModal();
  if (!getFilteredNotes().some(n => n.id === noteId)) {
    ui.activeView = 'all';
    resetAllFilters();
  }
  selectNote(noteId, q.startsWith('@') || q.startsWith('#') ? '' : q);
  const note = db.notes.find(n => n.id === noteId);
  if (note) showToast(`Richiamato: ${note.title || note.refCode}`);
}

// =========================================================================
// SMART PASTE MODAL
// =========================================================================
function htmlToCleanMarkdown(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, nav, footer, iframe').forEach(el => el.remove());
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.tagName.toLowerCase();
    const inner = Array.from(node.childNodes).map(walk).join('');
    if (tag === 'h1' || tag === 'h2') return `\n\n## ${inner.trim()}\n\n`;
    if (tag === 'h3' || tag === 'h4') return `\n\n### ${inner.trim()}\n\n`;
    if (tag === 'p' || tag === 'div' || tag === 'section') return `\n\n${inner.trim()}\n\n`;
    if (tag === 'br') return '\n';
    if (tag === 'li') return `\n- ${inner.trim()}`;
    if (tag === 'blockquote') return `\n\n> ${inner.trim()}\n\n`;
    if (tag === 'strong' || tag === 'b') return inner.trim() ? `**${inner.trim()}**` : '';
    if (tag === 'em' || tag === 'i') return inner.trim() ? `*${inner.trim()}*` : '';
    if (tag === 'a') {
      const href = node.getAttribute('href') || '';
      return /^https?:\/\//i.test(href) ? `[${inner.trim() || href}](${href})` : inner;
    }
    return inner;
  };
  return walk(doc.body).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function openPasteModal() {
  document.getElementById('paste-content-area').value = '';
  document.getElementById('paste-title-input').value = '';
  document.getElementById('paste-url-input').value = '';
  document.getElementById('paste-tags-input').value = '';
  document.getElementById('paste-recall-date').value = '';
  document.getElementById('paste-type-select').value = 'articolo';
  let defaultFolder = db.folders[0]?.id || '';
  if (ui.activeView.startsWith('folder:')) defaultFolder = ui.activeView.slice(7);
  populateFolderSelect(document.getElementById('paste-folder-select'), defaultFolder);
  document.getElementById('paste-modal').classList.remove('hidden');
  closeMobileSidebar();
  setTimeout(() => document.getElementById('paste-content-area').focus(), 40);
}
function closePasteModal() { document.getElementById('paste-modal').classList.add('hidden'); }

function handleSmartClipboardPaste(event) {
  const cd = event.clipboardData;
  if (!cd) return;
  const html = cd.getData('text/html');
  const plain = cd.getData('text/plain');
  if (html && html.trim().length > 20) {
    event.preventDefault();
    const cleaned = htmlToCleanMarkdown(html);
    const ta = document.getElementById('paste-content-area');
    const s = ta.selectionStart, e = ta.selectionEnd;
    ta.value = ta.value.slice(0, s) + cleaned + ta.value.slice(e);
    autoSuggestPasteTitle();
    detectPasteUrl(plain || cleaned);
  } else {
    setTimeout(() => {
      autoSuggestPasteTitle();
      detectPasteUrl(document.getElementById('paste-content-area').value);
    }, 10);
  }
}

function autoSuggestPasteTitle() {
  const inp = document.getElementById('paste-title-input');
  if (inp.value.trim()) return;
  const line = document.getElementById('paste-content-area').value.split('\n')
    .map(l => l.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim()).find(Boolean);
  if (line && !/^https?:\/\//i.test(line)) inp.value = line.slice(0, 95);
}

function detectPasteUrl(text) {
  const inp = document.getElementById('paste-url-input');
  if (inp.value.trim()) return;
  const m = String(text || '').match(/https?:\/\/[^\s)>"']+/i);
  if (m) inp.value = m[0];
}

function handlePasteFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let text = String(reader.result || '');
    if (file.name.endsWith('.html')) text = htmlToCleanMarkdown(text);
    document.getElementById('paste-content-area').value = text;
    if (!document.getElementById('paste-title-input').value.trim()) {
      document.getElementById('paste-title-input').value = file.name.replace(/\.[^.]+$/, '');
    }
    document.getElementById('paste-type-select').value = 'documento';
  };
  reader.readAsText(file);
  event.target.value = '';
}

function submitPasteModal() {
  const content = document.getElementById('paste-content-area').value.trim();
  let title = document.getElementById('paste-title-input').value.trim();
  if (!content && !title) { showToast('Inserisci almeno un titolo o del testo'); return; }
  if (!title) title = content.split('\n')[0].replace(/^#+\s*/, '').slice(0, 80) || 'Documento incollato';
  const folderId = document.getElementById('paste-folder-select').value;
  const now = new Date().toISOString();
  const note = {
    id: 'n-' + Date.now(),
    refCode: generateRefCode(),
    recallAlias: '',
    title,
    type: document.getElementById('paste-type-select').value,
    folderId,
    sourceUrl: document.getElementById('paste-url-input').value.trim(),
    tags: document.getElementById('paste-tags-input').value.split(',').map(t => t.replace(/^#/, '').trim().toLowerCase()).filter(Boolean),
    pinned: false,
    recallDate: document.getElementById('paste-recall-date').value,
    createdAt: now,
    updatedAt: now,
    content
  };
  db.notes.unshift(note);
  saveState();
  closePasteModal();
  ui.editorMode = 'read';
  if (!getFilteredNotes().some(n => n.id === note.id)) ui.activeView = folderId ? `folder:${folderId}` : 'all';
  selectNote(note.id);
  showToast(`Catalogato come ${note.refCode}`);
}

// =========================================================================
// FOLDER & SUBFOLDER MODAL
// =========================================================================
function openFolderModal(folderId, presetParentId) {
  ui.editingFolderId = folderId;
  const existing = folderId ? getFolderById(folderId) : null;
  document.getElementById('folder-modal-title').textContent = existing
    ? (existing.parentId ? 'Modifica Sotto-cartella' : 'Modifica Cartella')
    : (presetParentId ? 'Nuova Sotto-cartella' : 'Nuova Cartella Argomento');
  document.getElementById('folder-name-input').value = existing ? existing.name : '';

  const parentSel = document.getElementById('folder-parent-select');
  const roots = db.folders.filter(f => !f.parentId && f.id !== folderId);
  const hasSubs = existing && getSubfolderIds(existing.id).length > 0;
  parentSel.innerHTML = `<option value="">Nessuna (Cartella principale)</option>` +
    (hasSubs ? '' : roots.map(p => `<option value="${p.id}">${escapeHtml(p.icon || '📁')} ${escapeHtml(p.name)}</option>`).join(''));
  parentSel.value = existing ? (existing.parentId || '') : (presetParentId || '');

  if (existing) {
    ui.folderDraftColor = existing.color;
    ui.folderDraftIcon = existing.icon || '📁';
  } else {
    const used = new Set(db.folders.map(f => f.color));
    const unused = TOPIC_COLORS.find(c => !used.has(c.hex));
    const parentObj = presetParentId ? getFolderById(presetParentId) : null;
    ui.folderDraftColor = unused ? unused.hex : (TOPIC_COLORS.find(c => !parentObj || c.hex !== parentObj.color)?.hex || TOPIC_COLORS[0].hex);
    ui.folderDraftIcon = FOLDER_SYMBOLS[db.folders.length % FOLDER_SYMBOLS.length];
  }

  document.getElementById('folder-delete-btn').classList.toggle('hidden', !existing);
  renderFolderPickers();
  updateFolderPreview();
  document.getElementById('folder-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('folder-name-input').focus(), 40);
}
function closeFolderModal() { document.getElementById('folder-modal').classList.add('hidden'); }

function renderFolderPickers() {
  document.getElementById('folder-color-picker').innerHTML = TOPIC_COLORS.map(c => `
    <button type="button" onclick="selectFolderColor('${c.hex}')" class="color-opt ${ui.folderDraftColor.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''}">
      <span class="color-dot" style="width:14px;height:14px;background:${c.hex};"></span>
      <span class="truncate">${c.name}</span>
    </button>`).join('');
  document.getElementById('folder-icon-picker').innerHTML = FOLDER_SYMBOLS.map(sym => `
    <button type="button" onclick="selectFolderIcon('${sym}')" class="symbol-opt ${ui.folderDraftIcon === sym ? 'active' : ''}">${sym}</button>`).join('');
}

function selectFolderColor(hex) { ui.folderDraftColor = hex; renderFolderPickers(); updateFolderPreview(); }
function selectFolderIcon(sym) { ui.folderDraftIcon = sym; renderFolderPickers(); updateFolderPreview(); }

function updateFolderPreview() {
  const name = document.getElementById('folder-name-input').value.trim() || 'Argomento';
  const pid = document.getElementById('folder-parent-select').value;
  const parent = pid ? getFolderById(pid) : null;
  const badge = document.getElementById('folder-preview-badge');
  badge.style.background = `${ui.folderDraftColor}22`;
  badge.style.color = ui.folderDraftColor;
  badge.innerHTML = `<span>${ui.folderDraftIcon}</span><span>${escapeHtml(parent ? `${parent.name} › ${name}` : name)}</span>`;
}

function saveFolderModal() {
  const name = document.getElementById('folder-name-input').value.trim();
  if (!name) { showToast('Inserisci un nome'); return; }
  const parentId = document.getElementById('folder-parent-select').value || null;
  if (ui.editingFolderId) {
    const f = getFolderById(ui.editingFolderId);
    if (f) { f.name = name; f.parentId = parentId; f.color = ui.folderDraftColor; f.icon = ui.folderDraftIcon; }
    showToast(`Cartella "${name}" aggiornata`);
  } else {
    db.folders.push({ id: 'f-' + Date.now(), name, parentId, color: ui.folderDraftColor, icon: ui.folderDraftIcon });
    if (parentId) db.expandedFolders[parentId] = true;
    showToast(parentId ? `Sotto-cartella "${name}" creata` : `Cartella "${name}" creata`);
  }
  saveState();
  closeFolderModal();
  renderAll();
}

function deleteEditingFolder() {
  const f = getFolderById(ui.editingFolderId);
  if (!f) return;
  closeFolderModal();
  openConfirmModal(
    `Elimina "${f.name}"`,
    'Gli appunti contenuti non verranno persi: saranno spostati nella cartella superiore o in "Senza cartella".',
    () => {
      const fallback = f.parentId || '';
      db.folders.forEach(item => { if (item.parentId === f.id) item.parentId = null; });
      db.notes.forEach(n => { if (n.folderId === f.id) n.folderId = fallback; });
      db.folders = db.folders.filter(item => item.id !== f.id);
      if (ui.activeView === `folder:${f.id}`) ui.activeView = 'all';
      saveState();
      renderAll();
      showToast(`Cartella "${f.name}" eliminata`);
    }
  );
}

// =========================================================================
// CONFIRM, ICON & JSON BACKUP
// =========================================================================
function openConfirmModal(title, desc, cb) {
  document.getElementById('confirm-modal-title').textContent = title;
  document.getElementById('confirm-modal-desc').textContent = desc;
  ui.confirmCallback = cb;
  document.getElementById('confirm-modal').classList.remove('hidden');
}
function closeConfirmModal() { document.getElementById('confirm-modal').classList.add('hidden'); ui.confirmCallback = null; }
document.getElementById('confirm-modal-action').addEventListener('click', () => {
  const cb = ui.confirmCallback;
  closeConfirmModal();
  if (cb) cb();
});

function openIconModal() { document.getElementById('icon-modal').classList.remove('hidden'); }
function closeIconModal() { document.getElementById('icon-modal').classList.add('hidden'); }

function exportArchiveJSON() {
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: 'Folio', ...db }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `folio-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup JSON esportato');
}

function importArchiveJSON(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || '{}'));
      if (!Array.isArray(data.folders) || !Array.isArray(data.notes)) { showToast('File JSON non valido'); return; }
      db = {
        folders: data.folders,
        notes: data.notes,
        nextRefNumber: data.nextRefNumber || (data.notes.length + 1),
        recentIds: Array.isArray(data.recentIds) ? data.recentIds : [],
        savedSearches: Array.isArray(data.savedSearches) ? data.savedSearches : [],
        expandedFolders: data.expandedFolders || {}
      };
      ui.selectedNoteId = db.notes[0]?.id || null;
      ui.activeView = 'all';
      saveState();
      renderAll();
      showToast(`Importati ${db.notes.length} elementi`);
    } catch (e) {
      showToast('Errore lettura JSON');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// =========================================================================
// KEYBOARD SHORTCUTS & PWA URL SHORTCUT ACTIONS
// =========================================================================
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const m = document.getElementById('recall-modal');
    if (m.classList.contains('hidden')) openRecallModal();
    else closeRecallModal();
  } else if (e.key === 'Escape') {
    closeRecallModal();
    closePasteModal();
    closeFolderModal();
    closeConfirmModal();
    closeIconModal();
  }
});

function handleShortcutParams() {
  const action = new URLSearchParams(window.location.search).get('action');
  if (action === 'paste') setTimeout(openPasteModal, 120);
  else if (action === 'new') setTimeout(createNewNote, 120);
  else if (action === 'recall') setTimeout(openRecallModal, 120);
}

// =========================================================================
// INIT
// =========================================================================
function renderAll() {
  renderSidebar();
  renderNotesList();
  renderDetailPane();
}

renderAll();
initInstallBanner();
handleShortcutParams();
