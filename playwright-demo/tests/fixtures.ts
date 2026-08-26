import { test as base, expect } from '@playwright/test';
import { LoginApi } from './api/login.api';
import { LoginPage } from './pages/login.page';

type TestFixtures = {
  loginPage: LoginPage;
  loginApi: LoginApi;
};

/** Provides ready-to-use page and API helpers to every test. */
export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  loginApi: async ({ request }, use) => {
    await use(new LoginApi(request));
  },
});

export { expect };
