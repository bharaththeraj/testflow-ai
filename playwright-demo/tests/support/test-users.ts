/** Test data comes from environment variables so credentials are not hard-coded in test steps. */
export const users = {
  valid: {
    username: process.env.LOGIN_VALID_USERNAME ?? 'qa.user',
    password: process.env.LOGIN_VALID_PASSWORD ?? 'ValidPassword1!',
  },
  locked: {
    username: process.env.LOGIN_LOCKED_USERNAME ?? 'locked.user',
    password: process.env.LOGIN_VALID_PASSWORD ?? 'ValidPassword1!',
  },
  invalidPassword: process.env.LOGIN_INVALID_PASSWORD ?? 'WrongPassword!',
};
