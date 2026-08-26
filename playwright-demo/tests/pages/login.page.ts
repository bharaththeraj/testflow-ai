import { expect, type Page } from '@playwright/test';

/** Encapsulates Login page locators and repeatable user actions. */
export class LoginPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/login');
  }

  async login(username: string, password: string) {
    await this.page.getByTestId('username-input').fill(username);
    await this.page.getByTestId('password-input').fill(password);
    await this.submit();
  }

  async submit() {
    await this.page.getByTestId('login-submit').click();
  }

  async expectRequiredFields() {
    await expect(this.page.getByTestId('username-validation')).toHaveText('Username is required');
    await expect(this.page.getByTestId('password-validation')).toHaveText('Password is required');
  }

  async expectError(message: string) {
    await expect(this.page.getByTestId('login-error')).toHaveText(message);
  }

  async expectDashboard(username: string) {
    await expect(this.page).toHaveURL('/dashboard');
    await expect(this.page.getByTestId('welcome-message')).toContainText(username);
  }
}
