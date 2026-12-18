import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const mailpit = `http://127.0.0.1:${process.env.MAILPIT_PORT ?? '8025'}`;

async function expectAccessible(page: Page) {
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

test('signed-out visitors see an accessible sign-in page and cannot open private pages', async ({ page }) => {
    for (const path of ['/sign-in', '/dashboard', '/account']) {
        await page.goto(path);
        await expect(page).toHaveURL(/\/sign-in$/);
        await expect(page).toHaveTitle('Sign in · h3ystack');
        await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
        await expect(page.getByLabel('Email address')).toBeVisible();
        await expectAccessible(page);
    }
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
});

test('a real Mailpit link signs in to accessible account pages', async ({ page, request }) => {
    const email = `browser-${randomUUID()}@example.com`;
    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByLabel('Email address').fill(email);
    await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
    await expectAccessible(page);

    const search = await request.get(`${mailpit}/api/v1/search`, { params: { query: `to:${email}` } });
    await expect(search).toBeOK();
    const { messages } = (await search.json()) as { messages: Array<{ ID: string; Subject: string }> };
    expect(messages).toHaveLength(1);
    expect(messages[0].Subject).toBe('Sign in to h3ystack');
    const message = await request.get(`${mailpit}/api/v1/message/${messages[0].ID}`);
    await expect(message).toBeOK();
    const { Text } = (await message.json()) as { Text: string };
    const link = Text.split(/\r?\n/).find(line => line.startsWith('http'));
    if (!link) throw new Error('Expected a sign-in link in the Mailpit message');

    await page.goto(link);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
    await expectAccessible(page);

    await page.getByRole('link', { name: 'Manage your account' }).click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole('heading', { name: 'Account', exact: true })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
    await expectAccessible(page);

    await page.goto('/sign-in');
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expectAccessible(page);

    await page.goto('/account');
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
