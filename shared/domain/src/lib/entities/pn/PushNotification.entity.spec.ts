import { faker } from '@faker-js/faker';
import PushNotificationEntity from './PushNotification.entity';

describe('PushNotificationEntity', () => {
  it('should throw error for invalid token', () => {
    const title = faker.lorem.word();
    const message = faker.lorem.words();
    const token = '';

    const props = {
      title,
      message,
      token,
    };

    const error = new Error(`Invalid device token ${token}`);
    expect(() => {
      PushNotificationEntity.create(props);
    }).toThrow(error.message);
  });

  it('should throw error for invalid title', () => {
    const title = '';
    const message = faker.lorem.words();
    const token = faker.datatype.uuid();

    const props = {
      title,
      message,
      token,
    };

    const error = new Error(`Invalid notification title ${title}`);
    expect(() => {
      PushNotificationEntity.create(props);
    }).toThrow(error.message);
  });

  it('should throw error for invalid message', () => {
    const title = faker.lorem.word();
    const message = '';
    const token = faker.datatype.uuid();

    const props = {
      title,
      message,
      token,
    };

    const error = new Error(`Invalid notification message ${message}`);
    expect(() => {
      PushNotificationEntity.create(props);
    }).toThrow(error.message);
  });

  it('should not throw error for valid props & create notification entity', () => {
    const title = faker.lorem.word();
    const message = faker.lorem.words();
    const token = faker.datatype.uuid();

    const props = {
      title,
      message,
      token,
    };

    const pushNotification = PushNotificationEntity.create(props);

    expect(pushNotification.id).toBeDefined();
    expect(pushNotification.title).toEqual(title);
    expect(pushNotification.token).toEqual(token);
    expect(pushNotification.message).toEqual(message);
  });
});
