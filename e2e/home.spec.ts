import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home is accessible and keyboard navigable', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('h3ystack');
    await expect(page.getByRole('heading', { name: 'Welcome to h3ystack' })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
});

test('home fits a narrow screen in dark mode', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Welcome to h3ystack' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
