import { expect, type APIRequestContext } from '@playwright/test';

/** Keeps login API requests reusable and independent from UI page objects. */
export class LoginApi {
  constructor(private readonly request: APIRequestContext) {}

  async login(username: string, password: string) {
    return this.request.post('/api/login', { data: { username, password } });
  }

  async expectStatus(username: string, password: string, status: number) {
    const response = await this.login(username, password);
    expect(response.status()).toBe(status);
    return response;
  }
}
