import { faker } from '@faker-js/faker';
import SendSmsRequest from './SendSms.request';

describe('SendSmsRequest', () => {
  it('should not throw exception when there are no validation issues', () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [
      faker.phone.number('+48 91 ### ## ##'),
      faker.phone.number('+48 91 ### ## ##'),
    ];

    expect(() => {
      new SendSmsRequest({
        sender,
        message,
        recipients,
      });
    }).not.toThrowError();
  });

  it('should throw exception when there is an invalid message', () => {
    const message = '';
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [
      faker.phone.number('+48 91 ### ## ##'),
      faker.phone.number('+48 91 ### ## ##'),
    ];
    expect(() => {
      new SendSmsRequest({
        sender,
        message,
        recipients,
      });
    }).toThrowError();
  });

  it('should throw exception when there is an invalid recipient', () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [''];

    expect(
      () =>
        new SendSmsRequest({
          sender,
          message,
          recipients,
        }),
    ).toThrowError();
  });

  it('should throw exception when there is an invalid sender', () => {
    const message = faker.lorem.words(10);
    const sender = '';
    const recipients = [faker.phone.number('+48 91 ### ## ##')];

    expect(() => {
      new SendSmsRequest({
        sender,
        message,
        recipients,
      });
    }).toThrowError();
  });
});
