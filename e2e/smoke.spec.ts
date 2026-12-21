import { expect, test } from '@playwright/test';

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`CyberKavach local-only smoke (${viewport.name} ${viewport.width}x${viewport.height})`, async ({
    page,
  }) => {
    const errors: string[] = [];
    const externalRequests: string[] = [];

    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });
    page.on('request', (req) => {
      const url = req.url();
      if (/^https?:\/\//i.test(url) && !url.startsWith('http://127.0.0.1:4173')) {
        externalRequests.push(url);
      }
    });

    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Verify no horizontal overflow on initial load
    const initialOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(initialOverflow).toBe(false);

    // Run a local message scan containing an OTP and verify it is masked in localStorage
    await page.getByTestId('nav-tab-message').click();
    const messageInput = page.locator('textarea').first();
    await expect(messageInput).toBeVisible();
    await messageInput.fill(
      'URGENT: Your SBI KYC is suspended. Share OTP 482910 or pay at http://sbi-kyc-alert.xyz'
    );
    await page.getByRole('button', { name: /check message|analyze/i }).first().click();
    await expect(page.getByTestId('risk-score-gauge')).toBeVisible();

    const storedJson = await page.evaluate(() =>
      Object.values(window.localStorage).join('\n')
    );
    expect(storedJson).not.toContain('482910');

    // Decode a generated sample QR code without opening external links
    await page.getByTestId('nav-tab-qr').click();
    await page.getByRole('button', { name: /Fraudulent "UPI Refund" QR/i }).click();
    await expect(page.getByTestId('qr-decoded-preview')).toBeVisible();
    await expect(page.getByTestId('risk-score-gauge')).toBeVisible();

    // Verify theme toggle & EN/Tamil language switching
    await page.getByTestId('theme-toggle-btn').click();
    await page.getByTestId('quick-lang-ta').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
    await page.getByTestId('quick-lang-en').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // Visit remaining primary views and confirm no overflow
    for (const tab of ['url', 'awareness', 'community', 'translate', 'guide', 'overview']) {
      await page.getByTestId(`nav-tab-${tab}`).click();
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `horizontal overflow on tab ${tab}`).toBe(false);
    }

    expect(errors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });
}
