let currentEntry = null;

document.getElementById('type-tabs').addEventListener('click', e => {
  if (!e.target.matches('.tab')) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  e.target.classList.add('active');
  const type = e.target.dataset.type;
  document.getElementById('numbers-section').style.display = type === 'trie' ? 'none' : '';
  document.getElementById('words-section').style.display = type === 'trie' ? '' : 'none';
});

document.getElementById('numbers-input').addEventListener('keydown', e => { if (e.key === 'Enter') generateTree(); });
document.getElementById('words-input').addEventListener('keydown', e => { if (e.key === 'Enter') generateTree(); });

document.getElementById('clear-all-btn').addEventListener('click', async () => {
  if (!confirm('Clear all history?')) return;
  await fetch('/api/history', { method: 'DELETE' });
  renderHistory([]);
});

async function generateTree() {
  const type = document.querySelector('.tab.active').dataset.type;
  const errEl = document.getElementById('error-msg');
  errEl.textContent = '';

  let numbers = [], words = [];

  if (type === 'trie') {
    const raw = document.getElementById('words-input').value.trim();
    if (!raw) { errEl.textContent = 'Enter at least one word.'; return; }
    words = raw.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  } else {
    const raw = document.getElementById('numbers-input').value.trim();
    if (!raw) { errEl.textContent = 'Enter at least one number.'; return; }
    numbers = raw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
    if (numbers.length === 0) { errEl.textContent = 'No valid numbers found.'; return; }
    if (numbers.length > 25) { errEl.textContent = 'Max 25 numbers allowed.'; return; }
  }

  const label = document.getElementById('label-input').value.trim();
  const btn = document.getElementById('generate-btn');
  btn.disabled = true; btn.textContent = 'Building…';

  try {
    const resp = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ numbers, words, tree_type: type, label })
    });
    const data = await resp.json();
    if (!resp.ok) { errEl.textContent = data.error || 'Error generating tree.'; return; }
    displayEntry(data.entry);
    const history = await fetchHistory();
    renderHistory(history);
  } catch (e) {
    errEl.textContent = 'Server error. Is the app running?';
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 1v14M1 8h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Generate';
  }
}

function displayEntry(entry) {
  currentEntry = entry;
  document.getElementById('empty-canvas').style.display = 'none';
  document.getElementById('tree-container').style.display = 'flex';

  document.getElementById('tree-title').textContent = entry.label;
  const d = new Date(entry.timestamp);
  document.getElementById('tree-timestamp').textContent =
    d.toLocaleDateString() + '  ' + d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});

  document.getElementById('svg-output').innerHTML = Renderer.render(entry);

  const t = entry.traversals;
  const grid = document.getElementById('traversals-grid');
  if (t && Object.keys(t).length > 0) {
    grid.style.display = 'grid';
    document.getElementById('trav-pre').textContent = (t.preorder || []).join(', ') || '—';
    document.getElementById('trav-ino').textContent = (t.inorder || []).join(', ') || '—';
    document.getElementById('trav-post').textContent = (t.postorder || []).join(', ') || '—';
    document.getElementById('trav-lvl').textContent = (t.levelorder || []).join(', ') || '—';
  } else {
    grid.style.display = 'none';
  }
}

async function fetchHistory() {
  const resp = await fetch('/api/history');
  return resp.json();
}

function renderHistory(history) {
  const el = document.getElementById('history-list');
  if (!history || history.length === 0) {
    el.innerHTML = '<div class="empty-state">No generations yet.<br>Build your first tree!</div>';
    return;
  }
  el.innerHTML = history.map(entry => {
    const d = new Date(entry.timestamp);
    const time = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    const isActive = currentEntry && currentEntry.id === entry.id;
    return `
      <div class="history-item ${isActive ? 'active' : ''}" data-id="${entry.id}" onclick="loadEntry('${entry.id}')">
        <div class="h-label">${escHtml(entry.label)}</div>
        <div class="h-meta">
          <span class="h-type">${entry.tree_type.toUpperCase()}</span>
          <span class="h-time">${time}</span>
        </div>
        <button class="h-delete" title="Delete" onclick="deleteEntry(event,'${entry.id}')">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>`;
  }).join('');
  _historyCache = history;
}

let _historyCache = [];

async function loadEntry(id) {
  const entry = _historyCache.find(e => e.id === id);
  if (!entry) return;
  displayEntry(entry);
  document.querySelectorAll('.history-item').forEach(el => {
    el.classList.toggle('active', el.dataset.id === id);
  });
}

async function deleteEntry(e, id) {
  e.stopPropagation();
  await fetch(`/api/history/${id}`, { method: 'DELETE' });
  const history = await fetchHistory();
  renderHistory(history);
  if (currentEntry && currentEntry.id === id) {
    currentEntry = null;
    document.getElementById('tree-container').style.display = 'none';
    document.getElementById('empty-canvas').style.display = 'flex';
  }
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

(async () => {
  const history = await fetchHistory();
  renderHistory(history);
  if (history.length > 0) displayEntry(history[0]);
})();
