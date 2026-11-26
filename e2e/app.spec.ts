import { expect, test } from '@playwright/test';

test('visits the app root url', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#container')).toContainText('Ready to create an app?');
});

test('initializes the trip expense database in IndexedDB', async ({ page }) => {
  await page.goto('/');

  const databaseNames = await page.evaluate(async () => {
    const databases = await indexedDB.databases();
    return databases.map((database) => database.name);
  });

  expect(databaseNames).toContain('trip-expense-manager');
});
