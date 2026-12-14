const statusLabels = { pending: 'Bekliyor', in_progress: 'Devam ediyor', completed: 'Tamamlandı' };
const priorityLabels = { low: 'Düşük', medium: 'Orta', high: 'Yüksek' };
const elements = {
  apiStatus: document.querySelector('#api-status'), list: document.querySelector('#task-list'), caption: document.querySelector('#list-caption'),
  search: document.querySelector('#search-input'), statusFilter: document.querySelector('#status-filter'), priorityFilter: document.querySelector('#priority-filter'),
  form: document.querySelector('#create-form'), submit: document.querySelector('#submit-button'), refresh: document.querySelector('#refresh-button'),
  loadMore: document.querySelector('#load-more'), pageSummary: document.querySelector('#page-summary'), toast: document.querySelector('#toast'),
};
let currentPage = 1;
let totalPages = 1;
let toastTimer;
let searchTimer;

async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = Array.isArray(body.details) ? ` ${body.details.map((item) => item.message).join(' ')}` : '';
    throw new Error(`${body.error || `İstek başarısız (${response.status})`}${details}`);
  }
  return body;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }).format(new Date(value));
}
function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle('is-error', isError);
  elements.toast.hidden = false;
  toastTimer = window.setTimeout(() => { elements.toast.hidden = true; }, 3600);
}
function setApiStatus(connected) {
  elements.apiStatus.classList.toggle('is-error', !connected);
  elements.apiStatus.lastElementChild.textContent = connected ? 'API bağlı' : 'API bağlantısı yok';
}
function updateOverview(summary) {
  document.querySelector('#count-total').textContent = summary.total ?? 0;
  document.querySelector('#count-open').textContent = summary.byStatus?.pending ?? 0;
  document.querySelector('#count-progress').textContent = summary.byStatus?.in_progress ?? 0;
  document.querySelector('#count-resolved').textContent = summary.byStatus?.completed ?? 0;
}
function renderTask(task) {
  const statusOptions = Object.entries(statusLabels).map(([value, label]) => `<option value="${value}" ${task.status === value ? 'selected' : ''}>${label}</option>`).join('');
  return `<article class="task-row" data-task-id="${escapeHtml(task.id)}">
    <div class="task-main"><details class="task-details"><summary class="task-title">${escapeHtml(task.title)}</summary>
      <p class="task-description">${escapeHtml(task.description)}</p>
      <p class="task-detail-line">${escapeHtml(task.project || 'Genel')} · Sorumlu: ${escapeHtml(task.assignee)}${task.dueDate ? ` · Son tarih: ${escapeHtml(formatDate(task.dueDate))}` : ''}</p>
    </details></div>
    <select class="task-select status-select" aria-label="${escapeHtml(task.title)} durumunu değiştir" data-id="${escapeHtml(task.id)}">${statusOptions}</select>
    <span class="priority priority-${escapeHtml(task.priority)}">${escapeHtml(priorityLabels[task.priority] || task.priority)}</span>
    <button class="delete-button" type="button" aria-label="${escapeHtml(task.title)} görevini sil" data-action="delete" data-id="${escapeHtml(task.id)}">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2m3 0-.7 10H5.7L5 6m3 3v4m4-4v4"/></svg>
    </button></article>`;
}
function renderEmpty() {
  elements.list.innerHTML = '<div class="empty-state"><span class="empty-icon" aria-hidden="true">✓</span><strong>Bu filtrede görev yok</strong><span>Yeni bir görev oluşturabilir veya filtreleri değiştirebilirsin.</span></div>';
}
async function loadTasks({ reset = true } = {}) {
  if (reset) currentPage = 1;
  elements.list.setAttribute('aria-busy', 'true');
  if (reset) elements.list.innerHTML = '<div class="loading-state"><span class="spinner" aria-hidden="true"></span> Görevler yükleniyor…</div>';
  const params = new URLSearchParams({ page: String(currentPage), limit: '8', sort: 'createdAt', order: 'desc' });
  if (elements.search.value.trim()) params.set('search', elements.search.value.trim());
  if (elements.statusFilter.value) params.set('status', elements.statusFilter.value);
  if (elements.priorityFilter.value) params.set('priority', elements.priorityFilter.value);
  try {
    const result = await api(`/api/tasks?${params}`);
    const markup = result.data.map(renderTask).join('');
    if (reset) elements.list.innerHTML = markup;
    else elements.list.insertAdjacentHTML('beforeend', markup);
    if (!result.data.length && reset) renderEmpty();
    elements.caption.textContent = `${result.pagination.total} görev`;
    totalPages = result.pagination.totalPages;
    const shown = Math.min(currentPage * result.pagination.limit, result.pagination.total);
    elements.pageSummary.textContent = result.pagination.total ? `${shown} / ${result.pagination.total} görev gösteriliyor` : '';
    elements.loadMore.hidden = !result.pagination.hasNextPage;
    setApiStatus(true);
  } catch (error) {
    if (reset) elements.list.innerHTML = `<div class="error-state"><strong>Görevler yüklenemedi</strong><span>${escapeHtml(error.message)}</span><button class="text-button" type="button" data-action="retry">Yeniden dene</button></div>`;
    setApiStatus(false);
    elements.caption.textContent = 'API yanıt vermiyor';
  } finally { elements.list.setAttribute('aria-busy', 'false'); }
}
async function loadSummary() {
  try { updateOverview((await api('/api/tasks/reports/summary')).data); }
  catch { updateOverview({ total: 0, byStatus: {} }); }
}
async function refresh() { await Promise.all([loadTasks(), loadSummary()]); }

elements.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!elements.form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(elements.form).entries());
  if (values.dueDate) values.dueDate = new Date(`${values.dueDate}T23:59:59.000Z`).toISOString();
  else delete values.dueDate;
  elements.submit.disabled = true;
  elements.submit.querySelector('span').textContent = 'Oluşturuluyor…';
  try {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify(values) });
    elements.form.reset();
    await refresh();
    showToast('Görev oluşturuldu ve listeye eklendi.');
  } catch (error) { showToast(error.message, true); }
  finally { elements.submit.disabled = false; elements.submit.querySelector('span').textContent = 'Görev oluştur'; }
});

elements.list.addEventListener('change', async (event) => {
  const select = event.target.closest('.status-select');
  if (!select) return;
  select.disabled = true;
  try {
    await api(`/api/tasks/${encodeURIComponent(select.dataset.id)}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) });
    showToast('Görev durumu güncellendi.');
    await refresh();
  } catch (error) { showToast(error.message, true); await refresh(); }
  finally { select.disabled = false; }
});

elements.list.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'retry') return refresh();
  if (button.dataset.action !== 'delete' || !window.confirm('Bu görevi silmek istiyor musun?')) return;
  button.disabled = true;
  try {
    await api(`/api/tasks/${encodeURIComponent(button.dataset.id)}`, { method: 'DELETE' });
    showToast('Görev silindi.');
    await refresh();
  } catch (error) { showToast(error.message, true); button.disabled = false; }
});

elements.search.addEventListener('input', () => { window.clearTimeout(searchTimer); searchTimer = window.setTimeout(() => loadTasks(), 250); });
elements.statusFilter.addEventListener('change', () => loadTasks());
elements.priorityFilter.addEventListener('change', () => loadTasks());
elements.refresh.addEventListener('click', refresh);
elements.loadMore.addEventListener('click', async () => { if (currentPage < totalPages) { currentPage += 1; await loadTasks({ reset: false }); } });
refresh();
