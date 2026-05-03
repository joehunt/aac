// Captures README screenshots from the running dev server. Requires:
//   npm run dev   # in a separate terminal
//   node scripts/screenshots.mjs
//
// Each shot pre-seeds localStorage with deterministic settings (WordPower 60
// vocabulary, stub LLM, listening off, no high contrast) so the captures are
// reproducible.

import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const URL = process.env.AAC_URL ?? 'http://localhost:5173/';
const OUT = 'docs/screenshots';
const DEVICES = [
  { name: 'desktop', width: 1280, height: 820 },
  { name: 'phone', width: 390, height: 844 },
];

const SETTINGS = {
  llmMode: 'stub',
  expansionEnabled: true,
  predictionEnabled: true,
  topicShelfEnabled: true,
  listeningEnabled: false,
  highContrast: false,
  fontScale: 1,
  voiceURI: null,
  speechRate: 1,
  vocabularyId: 'wordpower60',
};

// Use the system Chrome instead of a Playwright-bundled browser so the script
// works in environments where the playwright postinstall download is blocked.
const CHROME = process.env.CHROME_BIN ?? '/usr/bin/google-chrome';

async function withPage(viewport, fn) {
  const browser = await chromium.launch({ executablePath: CHROME });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 });
  await ctx.addInitScript((s) => {
    localStorage.setItem('aac.settings.v1', JSON.stringify(s));
  }, SETTINGS);
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  // Settle any async predictions / topic fetches.
  await page.waitForTimeout(800);
  try {
    await fn(page);
  } finally {
    await browser.close();
  }
}

async function tap(page, selector) {
  await page.locator(selector).first().click();
  await page.waitForTimeout(300);
}

async function shot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log('saved', name);
}

await mkdir(OUT, { recursive: true });

for (const device of DEVICES) {
  // 1. Home page (WordPower 60 layout)
  await withPage(device, async (page) => {
    await shot(page, `${device.name}-01-home`);
  });

  // 2. EAT follow-on page (context page mechanic + sub-folder strip)
  await withPage(device, async (page) => {
    await tap(page, 'button[aria-label="eat"]');
    await shot(page, `${device.name}-02-eat-followon`);
  });

  // 3. Sentence with expansion bar visible
  await withPage(device, async (page) => {
    await tap(page, 'button[aria-label="I"]');
    await tap(page, 'button[aria-label="want"]');
    await tap(page, 'button[aria-label="play"]');
    await page.waitForTimeout(800);
    await shot(page, `${device.name}-03-expansion-and-followon`);
  });

  // 4. Word morph popup open (mid-sentence modify)
  await withPage(device, async (page) => {
    await tap(page, 'button[aria-label="I"]');
    await tap(page, 'button[aria-label="want"]');
    await tap(page, 'button[aria-label="eat"]');
    // Tapping a verb on home opens its follow-on; navigate back to home.
    await tap(page, 'button[aria-label="Home"]');
    await page.waitForTimeout(300);
    // Tap the "want" word in the sentence to open the morph popup.
    await page.locator('.composition-word', { hasText: 'want' }).first().click();
    await page.waitForTimeout(400);
    await shot(page, `${device.name}-04-morph-popup`);
  });

  // 5. Search-driven prediction (live vocab matching)
  await withPage(device, async (page) => {
    const input = page.locator('.composition-input');
    await input.click();
    await input.type('elep', { delay: 60 });
    await page.waitForTimeout(400);
    await shot(page, `${device.name}-05-search`);
  });
}

console.log('Done.');
