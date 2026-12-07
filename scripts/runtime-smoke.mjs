import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright-core';

const port = Number(process.env.FLEETIQ_SMOKE_PORT ?? 5190);
const baseUrl = `http://127.0.0.1:${port}`;
const viteCli = path.join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const serverOutput = [];
let browser;
let page;
const consoleErrors = [];
const pageErrors = [];
const localRequestFailures = [];

const server = spawn(
  process.execPath,
  [viteCli, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] }
);

for (const stream of [server.stdout, server.stderr]) {
  stream.on('data', (chunk) => serverOutput.push(String(chunk)));
}

async function waitForServer(timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Vite exited early (${server.exitCode})\n${serverOutput.join('')}`);
    }
    if (serverOutput.join('').includes(`http://127.0.0.1:${port}/`)) return;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Vite did not answer within ${timeoutMs} ms\n${serverOutput.join('')}`);
}

async function login(page, profileLabel, email) {
  await page.goto(`${baseUrl}/login`, { waitUntil: 'commit' });
  await page.getByRole('heading', { name: 'Connexion FleetIQ' }).waitFor({ timeout: 120_000 });
  if (profileLabel !== 'Client FleetIQ') {
    await page.getByRole('button', { name: new RegExp(profileLabel) }).click();
  }
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill('demo-password');
  await page.getByRole('button', { name: 'Se connecter' }).click();
}

try {
  await waitForServer();
  console.log(`Vite ready at ${baseUrl}`);
  const probe = await fetch(baseUrl, { signal: AbortSignal.timeout(5_000) });
  if (probe.status !== 200) throw new Error(`Node HTTP probe returned ${probe.status}.`);
  const probeHtml = await probe.text();
  if (!probeHtml.includes('id="root"')) throw new Error('Vite response does not contain the React root.');
  console.log(`Node HTTP probe: ${probe.status}`);

  browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--disable-gpu', '--no-first-run', '--no-proxy-server', '--proxy-bypass-list=*']
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await context.newPage();
  console.log('Headless Chrome launched');
  page.setDefaultTimeout(45_000);
  page.setDefaultNavigationTimeout(90_000);
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(baseUrl)) {
      localRequestFailures.push(`${request.method()} ${request.url()} — ${request.failure()?.errorText}`);
    }
  });

  const httpStatus = probe.status;
  await login(page, 'Client FleetIQ', 'client@example.test');
  console.log('Chrome rendered unified login');
  await page.waitForURL('**/app', { timeout: 15_000 });
  await page.getByText('Suivi', { exact: true }).first().waitFor({ timeout: 15_000 });
  const clientText = await page.locator('body').innerText();
  if (clientText.length < 100) throw new Error('Client front-office rendered too little content.');
  const parcButton = page.getByRole('button', { name: /^Parc$/ }).first();
  if (await parcButton.count()) {
    await parcButton.click();
    await page.waitForTimeout(300);
  }

  await page.evaluate(() => sessionStorage.clear());
  await login(page, 'Admin TUNAV', 'admin@tunav.test');
  await page.waitForURL('**/backoffice/dashboard', { timeout: 15_000 });
  await page.getByText('Tableau de bord', { exact: true }).first().waitFor({ timeout: 15_000 });
  const clientsLink = page.getByRole('link', { name: /Clients/ }).first();
  if (!(await clientsLink.count())) throw new Error('Back-office Clients navigation link is missing.');
  await clientsLink.click();
  await page.waitForURL('**/backoffice/clients', { timeout: 15_000 });
  await page.getByText('Gestion Clients', { exact: false }).first().waitFor({ timeout: 15_000 });

  if (pageErrors.length || localRequestFailures.length) {
    throw new Error(
      `Runtime errors:\npage=${JSON.stringify(pageErrors)}\nrequests=${JSON.stringify(localRequestFailures)}`
    );
  }

  console.log(JSON.stringify({
    http: httpStatus,
    login: 'rendered',
    client: { profile: 'Client FleetIQ', route: '/app', rendered: true },
    backoffice: { profile: 'Admin TUNAV', routes: ['/backoffice/dashboard', '/backoffice/clients'], rendered: true },
    consoleErrors,
    pageErrors,
    localRequestFailures
  }, null, 2));
} catch (error) {
  const body = page ? await page.locator('body').innerText().catch(() => '') : '';
  console.error(JSON.stringify({
    error: error instanceof Error ? error.message : String(error),
    url: page?.url() ?? null,
    body: body.slice(0, 1000),
    consoleErrors,
    pageErrors,
    localRequestFailures,
    vite: serverOutput.join('').slice(-2000)
  }, null, 2));
  throw error;
} finally {
  if (browser) await browser.close();
  if (server.exitCode === null) server.kill();
}
