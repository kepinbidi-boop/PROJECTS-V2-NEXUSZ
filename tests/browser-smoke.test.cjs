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
