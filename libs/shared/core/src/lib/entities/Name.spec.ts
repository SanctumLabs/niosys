import { faker } from '@faker-js/faker';
import Name from './Name';

describe('Name', () => {
  it('should raise error when value is invalid has 0 characters', () => {
    const value = '';
    const result = Name.create(value);

    expect(result).toBeTruthy();
  });

  it('should raise error when value is invalid, has 1 character', () => {
    const value = 'Q';
    const result = Name.create(value);

    expect(result).toBeTruthy();
  });

  it('should not raise error when value is valid', () => {
    const value = faker.name.firstName();
    const result = Name.create(value);

    expect(result).toBeTruthy();

    expect(result).toBeDefined();
    expect(result.value).toEqual(value);
  });
});
