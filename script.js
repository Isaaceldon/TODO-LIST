let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let filter = 'all';

// Date display
const now = new Date();
document.getElementById('dateToday').textContent =
  now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function showError(msg) {
  const el = document.getElementById('errorMsg');
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 2500);
}

function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if (!text) { showError('⚠ La tâche ne peut pas être vide.'); input.focus(); return; }
  tasks.unshift({ id: Date.now(), text, done: false, created: new Date().toISOString(), editing: false });
  save();
  render();
  input.value = '';
  input.focus();
}

function toggleDone(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save(); render();
}

function startEdit(id) {
  tasks.forEach(t => t.editing = false);
  const t = tasks.find(t => t.id === id);
  if (t) { t.editing = true; save(); render(); }
  setTimeout(() => {
    const inp = document.querySelector(`[data-edit-id="${id}"]`);
    if (inp) { inp.focus(); inp.select(); }
  }, 50);
}

function saveEdit(id) {
  const inp = document.querySelector(`[data-edit-id="${id}"]`);
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  const val = inp ? inp.value.trim() : '';
  if (!val) { showError('⚠ La tâche ne peut pas être vide.'); return; }
  t.text = val;
  t.editing = false;
  save(); render();
}

function setFilter(f, btn) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render();
}

function render() {
  const list = document.getElementById('taskList');
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statDone').textContent = done;
  document.getElementById('statRemaining').textContent = total - done;

  let visible = tasks;
  if (filter === 'done') visible = tasks.filter(t => t.done);
  if (filter === 'active') visible = tasks.filter(t => !t.done);

  if (visible.length === 0) {
    list.innerHTML = `<div class="empty-state"><span class="icon">📋</span><p>${
      filter === 'done' ? 'Aucune tâche terminée.' :
      filter === 'active' ? 'Aucune tâche en cours.' :
      'Commencez par ajouter une tâche !'
    }</p></div>`;
    return;
  }

  list.innerHTML = visible.map(t => `
    <div class="task-item ${t.done ? 'done' : ''}" id="task-${t.id}">
      <label class="check-wrap">
        <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleDone(${t.id})">
        <div class="check-box" onclick="toggleDone(${t.id})">✓</div>
      </label>
      <div class="task-body">
        ${t.editing
          ? `<input class="task-edit-input" data-edit-id="${t.id}" value="${t.text.replace(/"/g, '&quot;')}"
               onkeydown="if(event.key==='Enter')saveEdit(${t.id}); if(event.key==='Escape'){tasks.find(t=>t.id===${t.id}).editing=false;save();render();}">`
          : `<div class="task-text">${escHtml(t.text)}</div>`
        }
        <div class="task-date">Créée le ${formatDate(t.created)}</div>
      </div>
      <div class="task-actions">
        ${t.editing
          ? `<button class="btn-icon save" onclick="saveEdit(${t.id})" title="Sauvegarder">✓</button>`
          : `<button class="btn-icon edit" onclick="startEdit(${t.id})" title="Modifier">✎</button>`
        }
        <button class="btn-icon del" onclick="deleteTask(${t.id})" title="Supprimer">✕</button>
      </div>
    </div>
  `).join('');
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

document.getElementById('taskInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

render();
