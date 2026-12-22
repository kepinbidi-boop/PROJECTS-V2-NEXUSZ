const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const publicRoot = path.resolve(__dirname, '../public');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8'
};

function startStaticServer() {
  const server = http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    } catch {
      response.writeHead(400).end('Bad Request');
      return;
    }

    if (pathname === '/') pathname = '/index.html';
    const filePath = path.resolve(publicRoot, '.' + pathname);
    if (filePath !== publicRoot && !filePath.startsWith(publicRoot + path.sep)) {
      response.writeHead(403).end('Forbidden');
      return;
    }

    fs.readFile(filePath, (error, bytes) => {
      if (error) {
        response.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Not Found');
        return;
      }
      response.writeHead(200, {
        'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      response.end(bytes);
    });
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        origin: `http://127.0.0.1:${address.port}`
      });
    });
  });
}

test('browser smoke: local mode, learning profile, game activity and reload persistence', {
  timeout: 120000
}, async () => {
  const { server, origin } = await startStaticServer();
  let browser;

  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    // Keep this E2E deterministic and offline: local assets are served normally,
    // while optional third-party CDN assets are replaced with harmless stubs.
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === origin) {
        await route.continue();
        return;
      }
      if (url.hostname === 'cdn.tailwindcss.com') {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: 'window.tailwind = window.tailwind || { config: {} }; const style = document.createElement("style"); style.textContent = ".hidden{display:none!important}"; document.head.appendChild(style);'
        });
        return;
      }
      if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('supabase-js')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: '/* Supabase intentionally absent in offline local-mode smoke test. */'
        });
        return;
      }
      if (['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'].includes(url.hostname)) {
        await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
        return;
      }
      await route.abort();
    });

    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#authPanel').waitFor({ state: 'visible' });
    await page.locator('#backendNotice').waitFor({ state: 'visible' });

    await page.locator('#localModeBtn').click();
    await page.locator('#appShell').waitFor({ state: 'visible' });

    const learningFrame = page.frameLocator('#legacyFrame');
    await learningFrame.locator('#loginView').waitFor({ state: 'visible' });
    await learningFrame.locator('#nameInput').fill('E2E Learner');
    await learningFrame.locator('#classInput').fill('X TEST 1');
    await learningFrame.locator('#absenInput').fill('1');
    await learningFrame.locator('#loginForm button[type="submit"]').click();

    await learningFrame.locator('#appView:not(.hidden)').waitFor({ state: 'visible' });
    await learningFrame.locator('#pageTitle').waitFor({ state: 'visible' });
    assert.equal((await learningFrame.locator('#pageTitle').innerText()).trim(), 'Dashboard');

    const savedName = await page.evaluate(() => {
      const raw = localStorage.getItem('nexus_tav_ultra_detail_v2');
      return raw ? JSON.parse(raw)?.user?.name : null;
    });
    assert.equal(savedName, 'E2E Learner', 'learning profile must persist to LocalStorage');

    await learningFrame.locator('#mobileMoreBtn').click();
    await learningFrame.locator('#mobileMoreMenu [data-view="game"]').click();
    await learningFrame.locator('#pageTitle').waitFor({ state: 'visible' });
    assert.equal((await learningFrame.locator('#pageTitle').innerText()).trim(), 'Game Edukasi');
    await learningFrame.locator('[data-open-game][data-game-mode="challenge"]').click();
    const answer = learningFrame.locator('[data-game-answer]').first();
    await answer.waitFor({ state: 'visible' });
    await answer.click();
    await learningFrame.locator('#content').getByText(/Benar|Belum tepat/).waitFor({ state: 'visible' });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('#localModeBtn').waitFor({ state: 'visible' });
    await page.locator('#localModeBtn').click();
    const reloadedFrame = page.frameLocator('#legacyFrame');
    await reloadedFrame.locator('#appView:not(.hidden)').waitFor({ state: 'visible' });
    await reloadedFrame.locator('#pageTitle').waitFor({ state: 'visible' });
    assert.equal((await reloadedFrame.locator('#pageTitle').innerText()).trim(), 'Dashboard');

    const restoredName = await page.evaluate(() => {
      const raw = localStorage.getItem('nexus_tav_ultra_detail_v2');
      return raw ? JSON.parse(raw)?.user?.name : null;
    });
    assert.equal(restoredName, 'E2E Learner', 'saved learner profile must survive a full gateway reload');
    assert.deepEqual(pageErrors, [], 'browser should not report uncaught JavaScript errors');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('browser smoke: online gateway handles mocked auth failures, signup and password reset states', {
  timeout: 120000
}, async () => {
  const { server, origin } = await startStaticServer();
  let browser;
  const pageErrors = [];
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === origin) {
        await route.continue();
        return;
      }
      if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('supabase-js')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: [
            'window.supabase = { createClient: () => ({ auth: {',
            'getSession: async () => ({ data: { session: null }, error: null }),',
            'onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),',
            'signInWithPassword: async ({ email, password }) => { window.__authCalls.push(["signin", email, password]); return { data: {}, error: { message: "Invalid login credentials" } }; },',
            'signUp: async ({ email, password }) => { window.__authCalls.push(["signup", email, password]); return { data: { session: null }, error: null }; },',
            'resetPasswordForEmail: async email => { window.__authCalls.push(["reset", email]); return { error: null }; },',
            'signOut: async () => ({ error: null }), updateUser: async () => ({ error: null })',
            '} }) }; window.__authCalls = [];'
          ].join('\n')
        });
        return;
      }
      if (url.hostname === 'cdn.tailwindcss.com') {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: 'window.tailwind = window.tailwind || { config: {} }; const style = document.createElement("style"); style.textContent = ".hidden{display:none!important}"; document.head.appendChild(style);'
        });
        return;
      }
      if (['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'].includes(url.hostname)) {
        await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
        return;
      }
      await route.abort();
    });

    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#authForm').waitFor({ state: 'visible' });
    await page.locator('#authMessage').waitFor({ state: 'visible' });

    await page.locator('#email').fill('e2e@example.test');
    await page.locator('#password').fill('WrongPassword123');
    await page.locator('#signInBtn').click();
    await page.getByText('Invalid login credentials').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#signInBtn').isDisabled(), false, 'login button re-enables after rejected auth');
    assert.equal(await page.locator('#signUpBtn').isDisabled(), false, 'signup button re-enables after rejected auth');

    await page.locator('#signUpBtn').click();
    await page.getByText(/Akun dibuat\. Periksa email/).waitFor({ state: 'visible' });

    await page.locator('#email').fill('');
    await page.locator('#forgotPasswordBtn').click();
    await page.getByText('Masukkan email akun terlebih dahulu.').waitFor({ state: 'visible' });

    await page.locator('#email').fill('e2e@example.test');
    await page.locator('#forgotPasswordBtn').click();
    await page.getByText(/Jika alamat email terdaftar, tautan pemulihan akan dikirim/).waitFor({ state: 'visible' });

    const calls = await page.evaluate(() => window.__authCalls);
    assert.deepEqual(calls, [
      ['signin', 'e2e@example.test', 'WrongPassword123'],
      ['signup', 'e2e@example.test', 'WrongPassword123'],
      ['reset', 'e2e@example.test']
    ]);
    assert.deepEqual(pageErrors, [], 'online gateway auth states should not cause uncaught JavaScript errors');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('browser smoke: online sync survives offline retry, pauses on revision conflict, and restores verified backups', {
  timeout: 120000
}, async () => {
  const fs = require('node:fs');
  const { createHash } = require('node:crypto');
  let browser;
  let context;
  let page;
  const { server, origin } = await startStaticServer();

  try {
    browser = await chromium.launch({ headless: true });
    context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      acceptDownloads: true
    });
    page = await context.newPage();

    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === origin) {
        await route.continue();
        return;
      }
      if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('supabase-js')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: [
            'window.__backend = { revision: 0, workspace: null, xp: 5, failNext: null, delayNextSave: 0, saveCalls: [] };',
            'const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));',
            'window.supabase = { createClient: () => ({',
            'auth: {',
            'getSession: async () => ({ data: { session: null }, error: null }),',
            'onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),',
            'signInWithPassword: async ({ email }) => ({ data: { session: { user: { id: "learner-e2e", email } } }, error: null }),',
            'signUp: async () => ({ data: { session: null }, error: null }),',
            'resetPasswordForEmail: async () => ({ error: null }),',
            'signOut: async () => ({ error: null }),',
            'updateUser: async () => ({ error: null })',
            '},',
            'rpc: async (name, args) => {',
            'if (name === "get_user_xp_total") return { data: [{ xp_total: window.__backend.xp }], error: null };',
            'if (name === "save_user_workspace") {',
            'const backend = window.__backend;',
            'backend.saveCalls.push({ expectedRevision: args.p_expected_revision, state: clone(args.p_state) });',
            'if (!navigator.onLine) return { data: null, error: { message: "Network request failed", code: "NETWORK_ERROR" } };',
            'if (backend.delayNextSave) { const delay = backend.delayNextSave; backend.delayNextSave = 0; await new Promise(resolve => setTimeout(resolve, delay)); }',
            'if (backend.failNext === "conflict") { backend.failNext = null; return { data: null, error: { message: "workspace_revision_conflict", code: "40001" } }; }',
            'if (Number(args.p_expected_revision) !== Number(backend.revision)) return { data: null, error: { message: "workspace_revision_conflict", code: "40001" } };',
            'backend.revision += 1;',
            'backend.workspace = { state: clone(args.p_state), revision: backend.revision, updated_at: new Date().toISOString() };',
            'return { data: [{ revision: backend.revision, updated_at: backend.workspace.updated_at }], error: null };',
            '}',
            'if (name === "import_legacy_workspace") {',
            'backend.revision += 1;',
            'backend.workspace = { state: clone(args.p_state), revision: backend.revision, updated_at: new Date().toISOString() };',
            'backend.xp += Number(args.p_legacy_xp || 0);',
            'return { data: [{ revision: backend.revision, xp_total: backend.xp }], error: null };',
            '}',
            'return { data: null, error: { message: "Unexpected RPC: " + name } };',
            '},',
            'from: table => {',
            'const query = {',
            'select() { return query; },',
            'eq() { return query; },',
            'maybeSingle: async () => ({ data: table === "user_workspaces" ? clone(window.__backend.workspace) : null, error: null }),',
            'order() { return query; },',
            'range: async () => ({ data: table === "xp_events" ? [] : [], error: null })',
            '};',
            'return query;',
            '}',
            '}) };'
          ].join('\n')
        });
        return;
      }
      if (url.hostname === 'cdn.tailwindcss.com') {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: 'window.tailwind = window.tailwind || { config: {} }; const style = document.createElement("style"); style.textContent = ".hidden{display:none!important}"; document.head.appendChild(style);'
        });
        return;
      }
      if (['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'].includes(url.hostname)) {
        await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
        return;
      }
      await route.abort();
    });

    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#authForm').waitFor({ state: 'visible' });
    await page.locator('#email').fill('sync-e2e@example.test');
    await page.locator('#password').fill('ValidPassword123');
    await page.locator('#signInBtn').click();
    await page.locator('#appShell').waitFor({ state: 'visible' });

    const frame = () => page.frames().find(item => item.url().includes('/legacy/index.html'));
    await page.frameLocator('#legacyFrame').locator('#loginView').waitFor({ state: 'visible' });
    await page.frameLocator('#legacyFrame').locator('#nameInput').fill('Sync Learner');
    await page.frameLocator('#legacyFrame').locator('#classInput').fill('X TEST 1');
    await page.frameLocator('#legacyFrame').locator('#absenInput').fill('1');
    await page.frameLocator('#legacyFrame').locator('#loginForm button[type="submit"]').click();

    await page.waitForFunction(() => window.__backend && window.__backend.revision >= 1, null, { timeout: 20000 });
    const firstFrame = frame();
    assert.ok(firstFrame, 'legacy learning frame should be loaded');

    const writeNote = async (key, value) => {
      await frame().evaluate(({ key, value }) => {
        const storageKey = 'nexus_tav_ultra_detail_v2';
        const state = JSON.parse(localStorage.getItem(storageKey));
        state.notes = state.notes || {};
        state.notes[key] = value;
        localStorage.setItem(storageKey, JSON.stringify(state));
      }, { key, value });
    };

    await context.setOffline(true);
    await writeNote('offlineProgress', 'saved while offline');
    await page.getByText('Menunggu jaringan').waitFor({ state: 'visible', timeout: 20000 });

    await context.setOffline(false);
    await page.waitForFunction(() => window.__backend.workspace?.state?.notes?.offlineProgress === 'saved while offline', null, { timeout: 20000 });
    assert.equal(await page.evaluate(() => window.__backend.xp), 5, 'offline retry must not mutate authoritative XP');

    // Force a save to remain in flight while the user requests a cloud refresh.
    // The refresh must queue behind that write and read its committed revision.
    await page.evaluate(() => { window.__backend.delayNextSave = 1300; });
    await writeNote('inFlightProgress', 'committed before refresh snapshot');
    await page.waitForFunction(
      () => window.__backend.saveCalls.some(call => call.state?.notes?.inFlightProgress === 'committed before refresh snapshot'),
      null,
      { timeout: 20000 }
    );
    await page.locator('#refreshCloudBtn').click();
    await page.waitForFunction(
      () => window.__backend.workspace?.state?.notes?.inFlightProgress === 'committed before refresh snapshot',
      null,
      { timeout: 20000 }
    );
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem('nexus_tav_ultra_detail_v2'))?.notes?.inFlightProgress === 'committed before refresh snapshot',
      null,
      { timeout: 20000 }
    );

    await page.evaluate(() => { window.__backend.failNext = 'conflict'; });
    await writeNote('conflictAttempt', 'must not overwrite the cloud');
    await page.getByText('Konflik sinkronisasi').waitFor({ state: 'visible', timeout: 20000 });
    const callsAtConflict = await page.evaluate(() => window.__backend.saveCalls.length);

    await writeNote('pausedLocalEdit', 'kept only until cloud refresh');
    await new Promise(resolve => setTimeout(resolve, 1400));
    assert.equal(
      await page.evaluate(() => window.__backend.saveCalls.length),
      callsAtConflict,
      'sync must remain paused after a revision conflict'
    );

    await page.locator('#refreshCloudBtn').click();
    await page.waitForFunction(() => document.getElementById('syncStatus')?.textContent.includes('Cloud tersambung'), null, { timeout: 20000 });
    const refreshSnapshot = await page.evaluate(() => ({
      raw: localStorage.getItem('nexus_tav_ultra_detail_v2'),
      cloud: window.__backend.workspace,
      revision: window.__backend.revision
    }));
    const afterRefresh = JSON.parse(refreshSnapshot.raw);
    assert.equal(
      afterRefresh.notes.offlineProgress,
      'saved while offline',
      'refresh should load the authoritative cloud snapshot; state=' + JSON.stringify(afterRefresh.notes) +
        '; cloud=' + JSON.stringify(refreshSnapshot.cloud?.state?.notes) +
        '; revision=' + refreshSnapshot.revision
    );
    assert.equal(afterRefresh.notes.conflictAttempt, undefined, 'stale local state must not be merged over the cloud');
    assert.equal(afterRefresh.notes.pausedLocalEdit, undefined, 'paused edits must not silently overwrite the cloud');

    const currentBackend = await page.evaluate(() => ({
      revision: window.__backend.revision,
      state: window.__backend.workspace.state,
      xp: window.__backend.xp
    }));
    const payload = {
      format: 'nexus-tav-cloud-backup',
      schemaVersion: 1,
      exportedAt: '2026-12-22T00:00:00.000Z',
      revision: currentBackend.revision,
      workspace: {
        ...currentBackend.state,
        notes: { ...currentBackend.state.notes, restoredMarker: 'restored from checksum-valid backup' }
      },
      xpLedger: [{ eventId: 'forged-local-xp', reason: 'practice_correct', points: 50000, createdAt: '2026-12-22T00:00:00.000Z' }]
    };
    const checksum = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    const validBackup = { ...payload, checksum };

    const revisionBeforeInvalidRestore = currentBackend.revision;
    const invalidBackup = { ...validBackup, checksum: '0'.repeat(64) };
    await page.locator('#cloudBackupInput').setInputFiles({
      name: 'invalid-cloud-backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(invalidBackup))
    });
    await page.getByText(/Checksum backup tidak cocok/).waitFor({ state: 'visible', timeout: 10000 });
    assert.equal(
      await page.evaluate(() => window.__backend.revision),
      revisionBeforeInvalidRestore,
      'invalid checksum must be rejected before any cloud write'
    );

    page.once('dialog', dialog => dialog.accept());
    await page.locator('#cloudBackupInput').setInputFiles({
      name: 'valid-cloud-backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(validBackup))
    });
    await page.waitForFunction(
      () => window.__backend.workspace?.state?.notes?.restoredMarker === 'restored from checksum-valid backup',
      null,
      { timeout: 20000 }
    );
    assert.equal(
      await page.evaluate(() => window.__backend.xp),
      5,
      'restore must ignore XP values contained in the backup ledger'
    );

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#exportCloudBtn').click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    assert.ok(downloadPath, 'cloud export should produce a downloadable backup');
    const exported = JSON.parse(await fs.promises.readFile(downloadPath, 'utf8'));
    const exportedChecksum = exported.checksum;
    delete exported.checksum;
    assert.equal(
      createHash('sha256').update(JSON.stringify(exported)).digest('hex'),
      exportedChecksum,
      'exported cloud backup checksum must validate'
    );
    assert.equal(exported.workspace.notes.restoredMarker, 'restored from checksum-valid backup');
    assert.deepEqual(pageErrors, [], 'sync, conflict and restore flows should not create uncaught browser errors');
  } finally {
    if (context) await context.close();
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
