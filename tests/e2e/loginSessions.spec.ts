import { expect, test } from '@playwright/test';
import { hashPassword } from 'better-auth/crypto';
import { and, eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';

import {
    databaseConnectionString,
    databaseTls,
} from '../../src/server/db/DatabaseConnection';
import { account, session, user } from '../../src/server/db/schemas/auth';

test.use({ screenshot: 'off', trace: 'off', video: 'off' });

test('password login, aged sessions, revocation and logout share one account', async ({
    baseURL,
    browser,
    page,
}) => {
    const url = process.env.E2E_SESSION_DATABASE_URL;
    test.skip(!url, 'Requires an explicit session test database');
    if (!url || !baseURL || new URL(baseURL).hostname !== 'localhost')
        throw new Error('Expected a local test server and database URL');
    const db = drizzle({
        connection: {
            connectionString: databaseConnectionString(url),
            ssl: databaseTls(url),
        },
    });
    const id = crypto.randomUUID();
    const email = `${id}@example.invalid`;
    const password = crypto.randomUUID();
    const other = await browser.newContext({ baseURL });
    try {
        await db
            .insert(user)
            .values({ email, emailVerified: true, id, name: 'Session test' });
        await db.insert(account).values({
            accountId: id,
            id: crypto.randomUUID(),
            password: await hashPassword(password),
            providerId: 'credential',
            userId: id,
        });
        const signInOther = async () => {
            const result = await other.request.post('/api/auth/sign-in/email', {
                data: { email, password },
                headers: { origin: baseURL },
            });
            expect(result.status()).toBe(200);
        };
        await signInOther();
        await page.context().addCookies([
            {
                name: 'better-auth.session_token',
                url: baseURL,
                value: 'unrelated-app',
            },
        ]);
        const destination = '/profile/account';
        await page.goto(destination);
        await expect(page).toHaveURL(/\/login\?callbackUrl=/u);
        await page.getByLabel('Email', { exact: true }).fill(email);
        await page
            .locator('input[autocomplete=current-password]')
            .fill(password);
        const submit = page.getByRole('button', {
            exact: true,
            name: 'Sign in',
        });
        await page.route(
            '**/api/auth/sign-in/email',
            (route) => route.abort(),
            { times: 1 },
        );
        await submit.click();
        await expect(
            page.getByText('Could not reach the server. Please try again.'),
        ).toBeVisible();
        let navigations = 0;
        page.on('request', (request) => {
            if (
                request.isNavigationRequest() &&
                request.url() === baseURL + destination
            )
                navigations++;
        });
        await submit.click();
        const current = page
            .getByText('Current', { exact: true })
            .filter({ visible: true });
        await expect(current).toHaveCount(1);
        await expect(current).toBeVisible();
        await expect(page).toHaveURL(destination);
        expect(navigations).toBe(1);
        await page.setViewportSize({ height: 844, width: 390 });
        await expect(current).toBeVisible();
        const pageWidth = await page.evaluate(
            () => document.documentElement.scrollWidth,
        );
        expect(pageWidth).toBeLessThanOrEqual(390);
        await page.setViewportSize({ height: 800, width: 1280 });
        const aged = await db
            .update(session)
            .set({ createdAt: sql`now() - interval '2 days'` })
            .where(eq(session.userId, id))
            .returning({ id: session.id });
        expect(aged).toHaveLength(2);
        await page.reload();
        await expect(current).toBeVisible();
        await page.route(
            '**/api/trpc/user.sessions.list*',
            (route) => route.abort(),
            { times: 1 },
        );
        await page.evaluate(() =>
            document.dispatchEvent(
                new Event('visibilitychange', { bubbles: true }),
            ),
        );
        await expect(
            page.getByText('Could not load active sessions.'),
        ).toBeVisible();
        await expect(page.getByText('No active sessions')).toHaveCount(0);
        await page
            .getByRole('button', { exact: true, name: 'Try again' })
            .click();
        await expect(current).toBeVisible();
        const revokeOthers = page.getByRole('button', {
            name: 'Sign out everywhere else',
        });
        await page.getByRole('button', { name: /Actions for/u }).click();
        await page.getByRole('menuitem', { name: 'Revoke' }).click();
        await page.getByRole('button', { exact: true, name: 'Revoke' }).click();
        await expect(revokeOthers).toHaveCount(0);
        await signInOther();
        await page.reload();
        await revokeOthers.click();
        await expect(revokeOthers).toHaveCount(0);
        await expect(current).toBeVisible();
        const nextPassword = crypto.randomUUID() + 'aA1';
        await page.locator('input[name=current]').fill(password);
        await page.locator('input[name=password]').fill(nextPassword);
        await page.locator('input[name=confirm]').fill(nextPassword);
        const refreshed = page.waitForResponse(
            (response) =>
                response.url().includes('/api/trpc/user.sessions.list') &&
                response.ok(),
            { timeout: 5000 },
        );
        await Promise.all([
            refreshed,
            page.getByRole('button', { exact: true, name: 'Save' }).click(),
        ]);
        await expect(current).toBeVisible();
        const revoked = await other.request.get('/api/auth/get-session');
        expect((await revoked.json()) === null).toBe(true);
        await page.getByRole('button', { name: /Account menu for/u }).click();
        await page
            .getByRole('menuitem', { exact: true, name: 'Sign out' })
            .click();
        await expect(page).toHaveURL('/');
        const remaining = await db
            .select({ id: session.id })
            .from(session)
            .where(eq(session.userId, id));
        expect(remaining).toHaveLength(0);
    } finally {
        try {
            await db
                .delete(user)
                .where(and(eq(user.id, id), eq(user.email, email)));
        } finally {
            await Promise.all([other.close(), db.$client.end()]);
        }
    }
});
