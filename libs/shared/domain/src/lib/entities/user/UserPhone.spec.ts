import { faker } from '@faker-js/faker';
import UserPhone from './UserPhone';

describe('UserPhone', () => {
  it('should raise error when email is invalid', () => {
    const value = 'invalid';

    expect(() => UserPhone.create(value)).toThrowError();
  });

  it('should not raise error when value is valid', () => {
    const value = faker.phone.number('+48 91 ### ## ##');
    const result = UserPhone.create(value);

    expect(result.value).toEqual(value);
    expect(result.isPrimary).toEqual(false);
  });
});
