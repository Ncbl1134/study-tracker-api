const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

// Use a temporary data file so tests never touch data/tasks.json.
const TEST_DATA = path.join(os.tmpdir(), `study-tracker-test-${process.pid}.json`);
process.env.TASKS_DATA_PATH = TEST_DATA;
const app = require('../src/app');

const SEED = [{ id: 1, title: 'Test Task', category: 'Study', status: 'todo' }];

function request(port, method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          resolve({ status: res.statusCode, json: raw ? JSON.parse(raw) : null });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

describe('Study Tracker API', () => {
  let server;
  let port;

  before(async () => {
    await fs.writeFile(TEST_DATA, JSON.stringify(SEED, null, 2), 'utf-8');
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = server.address().port;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(TEST_DATA, { force: true });
  });

  it('GET /health returns ok', async () => {
    const res = await request(port, 'GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'ok');
  });

  it('GET /api/tasks lists tasks with a total', async () => {
    const res = await request(port, 'GET', '/api/tasks');
    assert.equal(res.status, 200);
    assert.equal(res.json.total, 1);
    assert.equal(res.json.data[0].title, 'Test Task');
  });

  it('GET /api/tasks/:id returns 200, 400 for bad id, 404 when missing', async () => {
    assert.equal((await request(port, 'GET', '/api/tasks/1')).status, 200);
    assert.equal((await request(port, 'GET', '/api/tasks/abc')).status, 400);
    assert.equal((await request(port, 'GET', '/api/tasks/9999')).status, 404);
  });

  it('POST /api/tasks creates a task with defaults and returns 201', async () => {
    const res = await request(port, 'POST', '/api/tasks', { title: 'อ่านเอกสาร Node.js' });
    assert.equal(res.status, 201);
    assert.equal(res.json.data.title, 'อ่านเอกสาร Node.js');
    assert.equal(res.json.data.status, 'todo');
    assert.equal(res.json.data.category, 'General');
  });

  it('POST /api/tasks treats a null category as General', async () => {
    const res = await request(port, 'POST', '/api/tasks', { title: 'x', category: null });
    assert.equal(res.status, 201);
    assert.equal(res.json.data.category, 'General');
  });

  it('POST /api/tasks rejects empty title and invalid status with 400', async () => {
    assert.equal((await request(port, 'POST', '/api/tasks', { title: '   ' })).status, 400);
    assert.equal(
      (await request(port, 'POST', '/api/tasks', { title: 'a', status: 'later' })).status,
      400
    );
  });

  it('PATCH /api/tasks/:id updates status and rejects invalid input', async () => {
    const ok = await request(port, 'PATCH', '/api/tasks/1', { status: 'done' });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.data.status, 'done');
    assert.equal((await request(port, 'PATCH', '/api/tasks/1', { status: 'later' })).status, 400);
    assert.equal((await request(port, 'PATCH', '/api/tasks/9999', { status: 'done' })).status, 404);
  });

  it('DELETE /api/tasks/:id returns 204, then 404', async () => {
    const created = await request(port, 'POST', '/api/tasks', { title: 'to delete' });
    const id = created.json.data.id;
    assert.equal((await request(port, 'DELETE', `/api/tasks/${id}`)).status, 204);
    assert.equal((await request(port, 'DELETE', `/api/tasks/${id}`)).status, 404);
  });

  it('keeps every task when creates run concurrently', async () => {
    await fs.writeFile(TEST_DATA, '[]', 'utf-8');
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => request(port, 'POST', '/api/tasks', { title: `t${i}` }))
    );
    assert.ok(results.every((r) => r.status === 201));
    const ids = new Set(results.map((r) => r.json.data.id));
    assert.equal(ids.size, 10);
    const saved = JSON.parse(await fs.readFile(TEST_DATA, 'utf-8'));
    assert.equal(saved.length, 10);
  });
});
