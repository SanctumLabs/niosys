import { faker } from '@faker-js/faker';
import EmailSubject from './EmailSubject';

describe('Email Subject', () => {
  it('should return error if subject is invalid', () => {
    const subject = faker.lorem.paragraphs();

    const emailSubject = EmailSubject.create(subject);

    expect(emailSubject.errorValue()).toBeDefined();
    expect(emailSubject.isFailure).toBeTruthy();
    expect(emailSubject.isSuccess).toBeFalsy();
  });

  it('should return error if subject is valid', () => {
    const subject = faker.lorem.words(10);

    const emailSubject = EmailSubject.create(subject);

    expect(emailSubject.errorValue()).toBeUndefined();
    expect(emailSubject.isSuccess).toBeTruthy();
    expect(emailSubject.isFailure).toBeFalsy();
  });
});
