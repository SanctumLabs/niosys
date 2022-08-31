import { faker } from '@faker-js/faker';
import UserEmail from './UserEmail';

describe('UserEmail', () => {
  it('should raise error when email is invalid', () => {
    const value = 'invalid';
    const result = UserEmail.create(value);

    expect(result.isFailure).toBeTruthy();
  });

  it('should not raise error when value is valid', () => {
    const value = faker.internet.email();
    const result = UserEmail.create(value);

    expect(result.isSuccess).toBeTruthy();

    const actualNameValue = result.getValue();
    expect(actualNameValue).toBeDefined();
    expect(actualNameValue?.value).toEqual(value);
  });
});
