const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const app = require('../src/app');

const DATA_PATH = path.join(__dirname, '../data/tasks.json');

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
          resolve({
            status: res.statusCode,
            json: raw ? JSON.parse(raw) : null
          });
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
  let originalData;

  before(async () => {
    originalData = await fs.readFile(DATA_PATH, 'utf-8');
    await fs.writeFile(
      DATA_PATH,
      JSON.stringify(
        [{ id: 1, title: 'Test Task', category: 'Study', status: 'todo' }],
        null,
        2
      ),
      'utf-8'
    );

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = server.address().port;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.writeFile(DATA_PATH, originalData, 'utf-8');
  });

  it('GET /health returns ok', async () => {
    const res = await request(port, 'GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'ok');
  });

  it('POST /api/tasks creates a task and returns 201', async () => {
    const res = await request(port, 'POST', '/api/tasks', {
      title: 'อ่านเอกสาร Node.js',
      category: 'Study'
    });
    assert.equal(res.status, 201);
    assert.equal(res.json.data.title, 'อ่านเอกสาร Node.js');
    assert.equal(res.json.data.status, 'todo');
  });

  it('POST /api/tasks with empty title returns 400', async () => {
    const res = await request(port, 'POST', '/api/tasks', { title: '   ' });
    assert.equal(res.status, 400);
  });

  it('GET /api/tasks/9999 returns 404', async () => {
    const res = await request(port, 'GET', '/api/tasks/9999');
    assert.equal(res.status, 404);
  });
});