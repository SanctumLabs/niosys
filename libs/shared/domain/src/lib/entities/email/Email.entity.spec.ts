import { faker } from '@faker-js/faker';
import Email from './Email.entity';
import EmailMessage from './EmailMessage';
import EmailParticipant from './EmailParticipant';
import EmailSubject from './EmailSubject';

describe('Email', () => {
  it('should create a valid Email entity with valid values', () => {
    const emailAddress = faker.internet.exampleEmail();
    const name = faker.name.fullName();
    const subject = faker.lorem.word(5);
    const message = faker.lorem.words();

    const emailParticipant = EmailParticipant.create({ email: emailAddress, name });

    expect(emailParticipant.errorValue()).toBeUndefined();
    expect(emailParticipant.isFailure).toEqual(false);
    expect(emailParticipant.isSuccess).toEqual(true);

    const emailMessage = EmailMessage.create(message);

    expect(emailMessage.errorValue()).toBeUndefined();
    expect(emailMessage.isFailure).toEqual(false);
    expect(emailMessage.isSuccess).toEqual(true);

    const emailSubject = EmailSubject.create(subject);

    expect(emailSubject.errorValue()).toBeUndefined();
    expect(emailSubject.isFailure).toEqual(false);
    expect(emailSubject.isSuccess).toEqual(true);

    const emailParticipantValue = emailParticipant.getValue();
    const emailMessageValue = emailMessage.getValue();
    const emailSubjectValue = emailSubject.getValue();

    if (emailParticipantValue && emailMessageValue && emailSubjectValue) {
      const props = {
        recipient: emailParticipantValue,
        subject: emailSubjectValue,
        message: emailMessageValue,
      };

      const email = Email.create(props);

      expect(email.errorValue()).toBeUndefined();
      expect(email.isFailure).toEqual(false);
      expect(email.isSuccess).toEqual(true);

      const emailValue = email.getValue();

      expect(emailValue).toBeDefined();

      expect(emailValue?.id).toBeDefined();
      expect(emailValue?.attachments).toBeUndefined();
      expect(emailValue?.recipientName).toEqual(name);
      expect(emailValue?.recipientEmail).toEqual(emailAddress);
      expect(emailValue?.subject).toEqual(subject);
      expect(emailValue?.message).toEqual(message);
    }
  });
});
