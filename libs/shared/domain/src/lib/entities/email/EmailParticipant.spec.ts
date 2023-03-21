import { faker } from '@faker-js/faker';
import EmailParticipant from './EmailParticipant';

describe('EmailParticipant', () => {
  it('should return error for invalid email', () => {
    const props = {
      email: faker.lorem.word(),
      name: faker.name.fullName(),
    };

    const emailParticipant = EmailParticipant.create(props);
    expect(emailParticipant.isFailure).toBeTruthy();
    expect(emailParticipant.isSuccess).toBeFalsy();
    expect(emailParticipant.errorValue()).toBeDefined();
  });

  it('should return success for valid name with 1 character if provided', () => {
    const props = {
      email: faker.internet.email(),
      name: 'J',
    };

    const emailParticipant = EmailParticipant.create(props);
    expect(emailParticipant.isFailure).toBeFalsy();
    expect(emailParticipant.isSuccess).toBeTruthy();
    expect(emailParticipant.errorValue()).toBeUndefined();
  });

  it('should return value for valid props', () => {
    const props = {
      email: faker.internet.email(),
      name: faker.name.fullName(),
    };

    const emailParticipant = EmailParticipant.create(props);
    expect(emailParticipant.isFailure).toBeFalsy();
    expect(emailParticipant.isSuccess).toBeTruthy();
    expect(emailParticipant.errorValue()).toBeUndefined();

    const emailParticipantValue = emailParticipant.getValue();
    expect(emailParticipantValue).toBeDefined();

    if (!emailParticipantValue) {
      throw Error('Should not throw Error for Email Participant as values are valid');
    }

    const { email, name } = emailParticipantValue;

    expect(email).toEqual(props.email);
    expect(name).toEqual(props.name);
  });
});
