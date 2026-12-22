const test = require('node:test');
const assert = require('node:assert/strict');

const baseUrl = (process.env.STAGING_BASE_URL ||
  'https://nexus-tav-v3.nexus-tav-online.workers.dev').replace(/\/$/, '');
const timeoutSignal = () => AbortSignal.timeout(20000);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function read(pathname, init = {}) {
  let lastError;
  // Staging is a remote network dependency; retry transient DNS/TLS/edge errors
  // without masking HTTP assertion failures once a response is received.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(baseUrl + pathname, {
        ...init,
        signal: timeoutSignal()
      });
      return { response, body: await response.text() };
    } catch (error) {
      lastError = error;
      if (attempt < 3) await sleep(attempt * 1200);
    }
  }
  throw new Error(`Staging request failed after 3 attempts: ${pathname}; base=${baseUrl}; cause=${lastError?.cause?.code || lastError?.cause?.message || lastError?.message}`, { cause: lastError });
}

async function mapWithConcurrency(items, limit, mapper) {
  const output = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      output[index] = await mapper(items[index]);
    }
  });
  await Promise.all(workers);
  return output;
}

test('live staging serves the gateway, learning app, trust pages and required assets', {
  timeout: 180000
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

  const results = await mapWithConcurrency(paths, 3, async pathname => {
    const { response, body } = await read(pathname);
    assert.equal(response.status, 200, pathname + ' must return HTTP 200');
    assert.match(response.headers.get('content-type') || '', /^(text\/|application\/javascript)/i,
      pathname + ' must have a browser-readable content type');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.ok(response.headers.get('content-security-policy'), pathname + ' must include CSP');
    return { pathname, body };
  });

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

  const method = await read('/', { method: 'POST' });
  assert.equal(method.response.status, 405, 'Worker must reject methods other than GET and HEAD');
  assert.match(method.response.headers.get('allow') || '', /GET.*HEAD/);
});
