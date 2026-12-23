const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

process.env.CLIENT_ID = 'demo';
process.env.CLIENT_SECRET = 'test-only';
process.env.OLDDRAGON_BASE_URL = 'https://example.org';
const app = require('../app');

test('renders the login link and starts OAuth with PKCE', async t => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;

  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /href="\/login"/);

  const login = await fetch(base + '/login', { redirect: 'manual' });
  assert.equal(login.status, 302);
  const target = new URL(login.headers.get('location'));
  assert.equal(target.origin + target.pathname, 'https://example.org/authorize');
  assert.equal(target.searchParams.get('code_challenge_method'), 'S256');
  assert.ok(target.searchParams.get('code_challenge'));
  assert.ok(target.searchParams.get('state'));
});
