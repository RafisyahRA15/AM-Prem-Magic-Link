import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { makeToken, readToken, dispatch } from '../server/router.js';

test('tokens enforce signature, purpose and expiry', () => {
  const token = makeToken({ purpose: 'login', exp: 2000, email: 'test@example.com' }, 'secret');
  assert.equal(readToken(token, 'secret', 'login', 1000).email, 'test@example.com');
  assert.equal(readToken(token, 'wrong', 'login', 1000), null);
  assert.equal(readToken(token, 'secret', 'session', 1000), null);
  assert.equal(readToken(token, 'secret', 'login', 2000), null);
  assert.equal(readToken(token + 'x', 'secret', 'login', 1000), null);
});

test('local login, single use, session and logout', async () => {
  const server = createServer((req, res) => dispatch(req, res, { development: true }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (path, data, extra = {}) => fetch(origin + '/api/' + path, { method: 'POST', headers: { origin, 'content-type': 'application/json', ...extra }, body: JSON.stringify(data) });
  try {
    assert.equal((await post('request', { email: 'bad' })).status, 400);
    assert.equal((await post('request', { email: 'test@example.com' }, { origin: 'https://evil.example' })).status, 403);
    const request = await (await post('request', { email: 'test@example.com' })).json();
    assert.ok(request.demoLink);
    const token = new URLSearchParams(new URL(request.demoLink).hash.slice(1)).get('login');
    const verified = await post('verify', { token });
    assert.equal(verified.status, 200);
    const details = await verified.json();
    assert.match(details.reference, /^[0-9A-F]{16}$/);
    assert.ok(details.expiresAt > Date.now());
    const cookie = verified.headers.get('set-cookie').split(';')[0];
    assert.equal((await post('verify', { token })).status, 400);
    const session = await (await fetch(origin + '/api/session', { headers: { cookie } })).json();
    assert.equal(session.email, 'test@example.com');
    assert.equal(session.reference, details.reference);
    assert.equal(session.expiresAt, details.expiresAt);
    assert.match((await post('logout', {})).headers.get('set-cookie'), /Max-Age=0/);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
