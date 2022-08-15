import { faker } from '@faker-js/faker';
import Name from './Name';

describe('Name', () => {
  it('should raise error when value is invalid has 0 characters', () => {
    const value = '';
    const result = Name.create(value);

    expect(result.isFailure).toBeTruthy();
  });

  it('should raise error when value is invalid, has 1 character', () => {
    const value = 'Q';
    const result = Name.create(value);

    expect(result.isFailure).toBeTruthy();
  });

  it('should not raise error when value is valid', () => {
    const value = faker.name.firstName();
    const result = Name.create(value);

    expect(result.isSuccess).toBeTruthy();

    const actualNameValue = result.getValue();
    expect(actualNameValue).toBeDefined();
    expect(actualNameValue?.value).toEqual(value);
  });
});
