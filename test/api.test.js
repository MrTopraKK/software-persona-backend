const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const testDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-api-'));
process.env.TASKS_DATA_FILE = path.join(testDirectory, 'tasks.json');
fs.writeFileSync(process.env.TASKS_DATA_FILE, '[]\n');
const app = require('../src/app');
const server = app.listen(0);
const baseUrl = `http://127.0.0.1:${server.address().port}`;

function jsonRequest(method, body) { return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }; }

test('TaskFlow temel API ve görev CRUD akışı', async (t) => {
  t.after(() => {
    server.close();
    fs.rmSync(testDirectory, { recursive: true, force: true });
  });

  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const home = await fetch(baseUrl);
  assert.equal(home.headers.get('content-type').split(';')[0], 'text/html');
  assert.match(await home.text(), /TaskFlow/);

  const invalid = await fetch(`${baseUrl}/api/tasks`, jsonRequest('POST', { title: 'x', description: 'short' }));
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).details.length > 0);

  const createdResponse = await fetch(`${baseUrl}/api/tasks`, jsonRequest('POST', {
    title: 'API entegrasyonunu tamamla',
    description: 'Ödeme servisi için entegrasyonu bitir ve dokümante et.',
    assignee: 'Ada Yılmaz', project: 'Ödeme Platformu', priority: 'high',
  }));
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).data;
  assert.match(created.id, /^[0-9a-f-]{36}$/i);
  assert.equal(created.status, 'pending');
  assert.equal(created.assignee, 'Ada Yılmaz');
  assert.equal(created.project, 'Ödeme Platformu');
  assert.ok(created.createdAt);

  const filtered = await fetch(`${baseUrl}/api/tasks?status=pending&priority=high&project=${encodeURIComponent('Ödeme Platformu')}&page=1&limit=1`);
  assert.equal(filtered.status, 200);
  const list = await filtered.json();
  assert.equal(list.pagination.total, 1);
  assert.equal(list.data[0].id, created.id);

  const detail = await fetch(`${baseUrl}/api/tasks/${created.id}`);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).data.id, created.id);

  const update = await fetch(`${baseUrl}/api/tasks/${created.id}`, jsonRequest('PATCH', { status: 'in_progress', assignee: 'Can Demir' }));
  assert.equal(update.status, 200);
  const updated = (await update.json()).data;
  assert.equal(updated.status, 'in_progress');
  assert.equal(updated.assignee, 'Can Demir');
  assert.ok(updated.updatedAt >= created.updatedAt);

  const summary = await fetch(`${baseUrl}/api/tasks/reports/summary`);
  assert.equal(summary.status, 200);
  assert.equal((await summary.json()).data.byStatus.in_progress, 1);

  const deleted = await fetch(`${baseUrl}/api/tasks/${created.id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  const missing = await fetch(`${baseUrl}/api/tasks/${created.id}`);
  assert.equal(missing.status, 404);
});
