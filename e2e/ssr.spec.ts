// toggle:ssr:file
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('home arrives as rendered HTML', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole('heading', { name: 'Welcome to h3ystack' })).toBeVisible();
});
