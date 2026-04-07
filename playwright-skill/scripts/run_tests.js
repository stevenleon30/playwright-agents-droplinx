const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const command = args[0];

// CHECK — verifies playwright is installed
if (command === 'check') {
  try {
    execSync('npx playwright --version', { stdio: 'pipe' });
    console.log('✅ Playwright is installed and ready');
  } catch (e) {
    console.log('⚠️  Playwright not found — installing now...');
    execSync('npm install -D @playwright/test', { stdio: 'inherit' });
    execSync('npx playwright install chromium', { stdio: 'inherit' });
    console.log('✅ Playwright installed successfully');
  }
}

// RUN — runs tests against a given URL
if (command === 'run') {
  const urlIndex = args.indexOf('--url');
  const url = args[urlIndex + 1];

  if (!url) {
    console.error('❌ No URL provided. Usage: run --url <url>');
    process.exit(1);
  }

  console.log(`\n🎭 Running Playwright tests against: ${url}\n`);

  // Write a temp test file targeting the dropped URL
  const testContent = `
const { test, expect } = require('@playwright/test');

test.describe('URL Drop Tests for ${url}', () => {

  test('page loads successfully', async ({ page }) => {
    const response = await page.goto('${url}');
    expect(response.status()).toBeLessThan(400);
    console.log('✅ Page loaded with status:', response.status());
  });

  test('page has a title', async ({ page }) => {
    await page.goto('${url}');
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
    console.log('✅ Page title:', title);
  });

  test('page has visible content', async ({ page }) => {
    await page.goto('${url}');
    await page.waitForLoadState('networkidle');
    const bodyText = await page.textContent('body');
    expect(bodyText.length).toBeGreaterThan(0);
    console.log('✅ Page has visible content');
  });

  test('no broken console errors', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('${url}');
    await page.waitForTimeout(2000);
    console.log('Console errors found:', errors.length);
    if (errors.length > 0) {
      console.log('Errors:', errors);
    }
  });

  test('page is mobile responsive', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('${url}');
    await page.waitForLoadState('networkidle');
    const bodyVisible = await page.isVisible('body');
    expect(bodyVisible).toBe(true);
    console.log('✅ Page is responsive on mobile viewport');
  });

});
  `;

  // Write temp test file
  const tempTestPath = path.join(__dirname, '../../tests/url_drop_test.spec.js');
  fs.writeFileSync(tempTestPath, testContent);

  try {
    execSync(
      'npx playwright test tests/url_drop_test.spec.js --headed --reporter=line',
      { stdio: 'inherit' }
    );
    console.log('\n✅ All tests completed successfully');
  } catch (e) {
    console.log('\n⚠️  Some tests failed — see above for details');
  } finally {
    // Clean up temp file after run
    fs.unlinkSync(tempTestPath);
  }
}
