import { faker } from '@faker-js/faker';
import EmailParticipant from './EmailParticipant';

describe('EmailParticipant', () => {
  it('should return error for invalid email', () => {
    const props = {
      email: faker.lorem.word(),
      name: faker.name.fullName(),
    };

    expect(() => EmailParticipant.create(props)).toThrowError();
  });

  it('should return success for valid name with 1 character if provided', () => {
    const props = {
      email: faker.internet.email(),
      name: 'J',
    };

    expect(() => EmailParticipant.create(props)).not.toThrowError();
  });

  it('should return value for valid props', () => {
    const props = {
      email: faker.internet.email(),
      name: faker.name.fullName(),
    };

    const emailParticipant = EmailParticipant.create(props);
    expect(emailParticipant).toBeDefined();
    expect(emailParticipant.email).toBeDefined();
    expect(emailParticipant.name).toBeDefined();
    const { email, name } = emailParticipant;

    expect(email).toEqual(props.email);
    expect(name).toEqual(props.name);
  });
});
