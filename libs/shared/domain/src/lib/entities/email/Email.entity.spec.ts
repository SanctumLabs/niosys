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
    const emailMessage = EmailMessage.create(message);
    const emailSubject = EmailSubject.create(subject);

    const props = {
      recipient: emailParticipant,
      subject: emailSubject,
      message: emailMessage,
    };

    const email = Email.create(props);

    expect(email).toBeDefined();
    expect(email.id).toBeDefined();
    expect(email.attachments).toBeUndefined();
    expect(email.recipientName).toEqual(name);
    expect(email.recipientEmail).toEqual(emailAddress);
    expect(email.subject).toEqual(subject);
    expect(email.message).toEqual(message);
  });
});
