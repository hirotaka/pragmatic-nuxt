import { expect, test } from '@playwright/test';

import {
  createDiscussion,
  createUser,
} from '../../src/testing/data-generators';

test('serves deep links and preserves the browser demo on reload', async ({
  page,
}) => {
  const user = createUser();
  const discussion = createDiscussion();

  const registrationPath = '/auth/register/?source=demo';
  expect((await page.goto(registrationPath))?.status()).toBe(200);
  await expect(page).toHaveURL(registrationPath);
  await page.getByLabel('First Name').fill(user.firstName);
  await page.getByLabel('Last Name').fill(user.lastName);
  await page.getByLabel('Email Address').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByLabel('Team Name').fill(user.teamName);
  await page.getByRole('button', { name: 'Register' }).click();
  await page.waitForURL('/app');

  expect((await page.goto('/app/discussions'))?.status()).toBe(200);
  await page.getByRole('button', { name: 'Create Discussion' }).click();
  await page.getByLabel('Title').fill(discussion.title);
  await page.getByLabel('Body').fill(discussion.body);
  await page.getByRole('button', { name: 'Submit' }).click();

  await page
    .getByRole('row')
    .filter({ hasText: discussion.title })
    .getByRole('link', { name: 'View' })
    .click();
  await expect(page).toHaveURL(/\/app\/discussions\/[^/]+$/);
  expect((await page.reload())?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: discussion.title }),
  ).toBeVisible();
});

test('lets Vue Router handle unknown page URLs', async ({ page }) => {
  const response = await page.goto('/unknown-page');

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'Page Not Found' }),
  ).toBeVisible();
});
