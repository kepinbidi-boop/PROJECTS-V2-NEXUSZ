const test = require('node:test');
const assert = require('node:assert/strict');

const baseUrl = (process.env.STAGING_BASE_URL ||
  'https://nexus-tav-v3.nexus-tav-online.workers.dev').replace(/\/$/, '');
const timeoutSignal = () => AbortSignal.timeout(20000);

async function read(pathname, init = {}) {
  const response = await fetch(baseUrl + pathname, {
    ...init,
    signal: timeoutSignal()
  });
  return { response, body: await response.text() };
}

test('live staging serves the gateway, learning app, trust pages and required assets', {
  timeout: 90000
}, async () => {
  const paths = [
    '/',
    '/legacy/index.html',
    '/privacy.html',
    '/terms.html',
    '/about.html',
    '/editorial.html',
    '/config.js',
    '/online.css',
    '/online-core.js',
    '/online.js',
    '/community.html',
    '/community.css',
    '/community.js',
    '/learning-enhancements.js'
  ];

  const results = await Promise.all(paths.map(async pathname => {
    const { response, body } = await read(pathname);
    assert.equal(response.status, 200, pathname + ' must return HTTP 200');
    assert.match(response.headers.get('content-type') || '', /^(text\/|application\/javascript)/i,
      pathname + ' must have a browser-readable content type');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.ok(response.headers.get('content-security-policy'), pathname + ' must include CSP');
    return { pathname, body };
  }));

  const bodies = new Map(results.map(item => [item.pathname, item.body]));
  assert.match(bodies.get('/'), /Pembelajaran AI/);
  assert.match(bodies.get('/'), /id="legacyFrame"/);
  assert.match(bodies.get('/legacy/index.html'), /id="loginView"/);
  assert.match(bodies.get('/legacy/index.html'), /storageRecoveryPanel/);
  assert.match(bodies.get('/legacy/index.html'), /Narevv/);
  assert.match(bodies.get('/privacy.html'), /Kebijakan Privasi|Privasi/);
  assert.match(bodies.get('/terms.html'), /Ketentuan|Pengguna/);
  assert.match(bodies.get('/community.html'), /Ruang belajar teman/);
  assert.ok(bodies.get("/community.js").includes('api("me")'));
  assert.match(bodies.get('/learning-enhancements.js'), /Penguatan Semester 2/);
  assert.match(bodies.get('/learning-enhancements.js'), /Ensiklopedia Komponen Elektronika/);

  const missing = await read('/__e2e_route_that_does_not_exist__.html');
  assert.equal(missing.response.status, 404, 'unknown routes must not fall through to the homepage');

  const method = await fetch(baseUrl + '/', {
    method: 'POST',
    signal: timeoutSignal()
  });
  assert.equal(method.status, 405, 'Worker must reject methods other than GET and HEAD');
  assert.match(method.headers.get('allow') || '', /GET.*HEAD/);
});
