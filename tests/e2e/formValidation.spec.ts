import { expect, test } from '@playwright/test';

test('login form shows a field error on an empty submit', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { exact: true, name: 'Log in' }).click();
    await expect(
        page.getByText('Enter your password.', { exact: true }),
    ).toBeVisible();
});
