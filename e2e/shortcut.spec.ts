import { expect, test, chromium } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const fixture = readFileSync(path.resolve('fixtures/review.html'));

test('toggles edit mode with Command-Shift-E', async () => {
  const server: Server = createServer((_request, response) => {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(fixture);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('fixture server has no port');

  const extensionPath = path.resolve('output/chrome-mv3');
  const context = await chromium.launchPersistentContext('', {
    headless: false,
    args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
  });

  try {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto(`http://127.0.0.1:${address.port}/`);
    await expect(async () => {
      if ((await page.locator('[data-editui="editing"]').count()) === 0) {
        await page.keyboard.press('Shift+Meta+KeyE');
      }
      await expect(page.locator('[data-editui="editing"]')).toBeAttached();
    }).toPass({ timeout: 15_000 });

    await page.locator('#hero-heading').click();
    const prompt = page.locator('[data-editui="prompt-input"]');
    await expect(prompt).toBeFocused();
    await prompt.fill('Make this heading slightly smaller');
    await expect(page.getByRole('button', { name: 'Cancel' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Close' })).toBeVisible();
    const copy = page.locator('[data-editui="prompt-copy"]');
    await expect(copy).toBeVisible();
    await expect(copy.locator('svg')).toBeVisible();
    const add = page.getByRole('button', { name: 'Add' });
    await expect(add).toBeVisible();
    await expect(add.locator('svg')).toBeVisible();
    await copy.click();
    await expect(page.locator('[data-editui="editing"]')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('**DOM context:**');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('Make this heading slightly smaller');
    expect(copied).toContain('Pricing that scales with your research');
    expect(copied).toContain('<h1 id="hero-heading"');
    await page.waitForTimeout(350);
    await page.keyboard.press('Shift+Meta+KeyE');
    await expect(page.locator('[data-editui="editing"]')).toBeAttached();
    await page.waitForTimeout(350);
    await page.keyboard.press('Shift+Meta+KeyE');
    await expect(page.locator('[data-editui="editing"]')).toHaveCount(0);
  } finally {
    await context.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('shortcut opens the prompt under the cursor and Enter copies it', async () => {
  const server: Server = createServer((_request, response) => {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(fixture);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('fixture server has no port');

  const extensionPath = path.resolve('output/chrome-mv3');
  const context = await chromium.launchPersistentContext('', {
    headless: false,
    args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
  });

  try {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto(`http://127.0.0.1:${address.port}/`);
    const editing = page.locator('[data-editui="editing"]');
    const prompt = page.locator('[data-editui="prompt-input"]');
    await page.locator('[data-testid="card-one"]').hover();
    await expect(async () => {
      if ((await editing.count()) === 0) await page.keyboard.press('Shift+Meta+KeyE');
      await expect(editing).toBeAttached();
    }).toPass({ timeout: 15_000 });

    await expect(prompt).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(prompt).toBeFocused();
    await page.keyboard.type('Add more padding');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-editui="copied-toast"]')).toBeVisible();
    await expect(editing).toHaveCount(0);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('Add more padding');
    expect(copied).toContain('Fast review');
    await expect(page.locator('[data-editui="copied-toast"]')).toHaveCount(0);

    // Works again on the next element, and Add still collects into the batch.
    await page.locator('#hero-heading').hover();
    await page.keyboard.press('Shift+Meta+KeyE');
    await expect(prompt).toBeFocused();
    await expect(prompt).toHaveValue('');
    await page.keyboard.type('Make it smaller');
    await page.locator('[data-editui="prompt-add"]').click();
    await expect(page.locator('[data-editui="tray"] h2')).toHaveText('EditUI — 2 edits');
    await expect(page.locator('[data-editui="copied-note"]')).toHaveCount(1);

    // Enter copies after a click too, and leaves the collected note pending.
    await page.locator('[data-testid="card-two"]').click();
    await page.keyboard.type('Clicked note');
    await page.keyboard.press('Enter');
    await expect(editing).toHaveCount(0);
    const clicked = await page.evaluate(() => navigator.clipboard.readText());
    expect(clicked).toContain('Clicked note');
    expect(clicked).not.toContain('Make it smaller');
    await page.mouse.move(600, 500);
    await page.waitForTimeout(350);
    await page.keyboard.press('Shift+Meta+KeyE');
    await expect(page.locator('[data-editui="tray"] h2')).toHaveText('EditUI — 3 edits');
    await expect(page.locator('[data-editui="copied-note"]')).toHaveCount(2);
    await expect(prompt).toHaveCount(0);
  } finally {
    await context.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
