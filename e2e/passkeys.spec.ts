// toggle:passkeys:file
import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const mailpit = `http://127.0.0.1:${process.env.MAILPIT_PORT ?? '8025'}`;

async function expectAccessible(page: Page) {
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

test('a passkey added to the account signs in through autofill and can be removed', async ({ page, request }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('WebAuthn.enable', { enableUI: false });
    await cdp.send('WebAuthn.addVirtualAuthenticator', {
        options: {
            protocol: 'ctap2',
            transport: 'internal',
            hasResidentKey: true,
            hasUserVerification: true,
            isUserVerified: true,
            automaticPresenceSimulation: true,
        },
    });

    const email = `passkeys-${randomUUID()}@example.com`;
    await page.goto('/sign-in');
    const emailField = page.getByLabel('Email address');
    await expect(emailField).toHaveAttribute('autocomplete', 'email webauthn');
    await expect(page.getByRole('button', { name: 'Sign in with a passkey' })).toBeVisible();
    await expectAccessible(page);

    await emailField.fill(email);
    await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
    const search = await request.get(`${mailpit}/api/v1/search`, { params: { query: `to:${email}` } });
    await expect(search).toBeOK();
    const { messages } = (await search.json()) as { messages: Array<{ ID: string }> };
    expect(messages).toHaveLength(1);
    const message = await request.get(`${mailpit}/api/v1/message/${messages[0].ID}`);
    await expect(message).toBeOK();
    const { Text } = (await message.json()) as { Text: string };
    const link = Text.split(/\r?\n/).find(line => line.startsWith('http'));
    if (!link) throw new Error('Expected a sign-in link in the Mailpit message');
    await page.goto(link);
    await expect(page).toHaveURL('/dashboard');
    await page.getByRole('link', { name: 'Manage your account' }).click();

    await page.getByLabel('Passkey name (optional)').fill('Work laptop');
    await page.getByRole('button', { name: 'Add a passkey' }).click();
    const list = page.getByRole('list', { name: 'Your passkeys' });
    await expect(list.getByRole('listitem')).toHaveText(/Work laptop/);
    await expectAccessible(page);

    const login = page.waitForResponse(response => new URL(response.url()).pathname === '/passkeys/login');
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    expect((await login).status()).toBe(200);
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByText(email)).toBeVisible();
    await expectAccessible(page);

    await page.getByRole('link', { name: 'Manage your account' }).click();
    await list.getByRole('button', { name: 'Remove Work laptop' }).click();
    await expect(page.getByText('No passkeys yet.')).toBeVisible();
    await expectAccessible(page);
});
