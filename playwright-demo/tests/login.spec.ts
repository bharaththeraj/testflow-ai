import { expect, test } from './fixtures';
import { users } from './support/test-users';

test('UI-001: valid credentials open the dashboard', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login(users.valid.username, users.valid.password);
  await loginPage.expectDashboard(users.valid.username);
});

test('UI-002: username and password are mandatory', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.submit();
  await loginPage.expectRequiredFields();
});

test('UI-003: invalid credentials show an error', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login(users.valid.username, users.invalidPassword);
  await loginPage.expectError('Invalid username or password');
});

test('UI-004: locked users cannot log in', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login(users.locked.username, users.locked.password);
  await loginPage.expectError('This account is locked');
});

test('API-001: login API returns appropriate status codes', async ({ loginApi }) => {
  const valid = await loginApi.expectStatus(users.valid.username, users.valid.password, 200);
  expect(await valid.json()).toEqual({ accessToken: expect.any(String) });
  await loginApi.expectStatus(users.valid.username, users.invalidPassword, 401);
  await loginApi.expectStatus(users.locked.username, users.locked.password, 423);
});
