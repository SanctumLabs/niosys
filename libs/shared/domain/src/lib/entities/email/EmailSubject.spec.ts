import { faker } from '@faker-js/faker';
import EmailSubject from './EmailSubject';

describe('Email Subject', () => {
  it('should return error if subject is invalid', () => {
    const subject = '';

    expect(() => EmailSubject.create(subject)).toThrowError();
  });

  it('should return value if subject is valid', () => {
    const subject = faker.lorem.words(10);

    const emailSubject = EmailSubject.create(subject);

    expect(emailSubject).toBeDefined();
    expect(emailSubject.value).toEqual(subject);
  });
});
