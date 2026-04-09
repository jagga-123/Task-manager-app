const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../src/app');
const taskStore = require('../src/store/taskStore');

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);

    server.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function request(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const body = await response.json();
  return { response, body };
}

async function run() {
  const { server, baseUrl } = await startServer();

  try {
    taskStore.clearTasks();

    const emptyList = await request(baseUrl, '/tasks');
    assert.equal(emptyList.response.status, 200);
    assert.deepEqual(emptyList.body.data, []);

    const invalidCreate = await request(baseUrl, '/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: '   ' }),
    });
    assert.equal(invalidCreate.response.status, 400);
    assert.equal(invalidCreate.body.success, false);

    const created = await request(baseUrl, '/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'Write tests' }),
    });
    assert.equal(created.response.status, 201);
    assert.equal(created.body.data.title, 'Write tests');
    assert.equal(created.body.data.completed, false);
    assert.ok(created.body.data.id);
    assert.ok(created.body.data.createdAt);

    const taskId = created.body.data.id;

    const updated = await request(baseUrl, `/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.data.completed, true);

    const renamed = await request(baseUrl, `/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title: 'Write more tests' }),
    });
    assert.equal(renamed.response.status, 200);
    assert.equal(renamed.body.data.title, 'Write more tests');

    const deleted = await request(baseUrl, `/tasks/${taskId}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.response.status, 200);
    assert.equal(deleted.body.data.id, taskId);

    const notFound = await request(baseUrl, `/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: false }),
    });
    assert.equal(notFound.response.status, 404);

    console.log('All backend tests passed.');
  } finally {
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

