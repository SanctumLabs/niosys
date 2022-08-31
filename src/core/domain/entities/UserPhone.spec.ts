import { faker } from '@faker-js/faker';
import UserPhone from './UserPhone';

describe('UserPhone', () => {
  it('should raise error when email is invalid', () => {
    const value = 'invalid';
    const result = UserPhone.create(value);

    expect(result.isFailure).toBeTruthy();
  });

  it('should not raise error when value is valid', () => {
    const value = faker.phone.number('+48 91 ### ## ##');
    const result = UserPhone.create(value);

    expect(result.isSuccess).toBeTruthy();

    const actualNameValue = result.getValue();
    expect(actualNameValue).toBeDefined();
    expect(actualNameValue?.value).toEqual(value);
  });
});
