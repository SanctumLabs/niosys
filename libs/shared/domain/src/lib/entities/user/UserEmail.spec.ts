import { faker } from '@faker-js/faker';
import UserEmail from './UserEmail';

describe('UserEmail', () => {
  it('should raise error when email is invalid', () => {
    const value = 'invalid';

    expect(() => UserEmail.create(value)).toThrowError();
  });

  it('should not raise error when value is valid', () => {
    const value = faker.internet.email();
    const result = UserEmail.create(value);

    expect(result).toBeDefined();
    expect(result?.value).toEqual(value);
  });
});
