import 'reflect-metadata';
import container from '@di/container';
import types from '@di/modules';

describe('container', () => {
  it.each([types.PostgresDbClient, types.MongoDbClient, types.KafkaProducerClient])(
    'resolves the same %s instance everywhere it is injected',
    (identifier) => {
      expect(container.get(identifier)).toBe(container.get(identifier));
    },
  );

  it('binds the FCM push notification service under its own identifier', () => {
    expect(container.isBound(types.FcmNotificationSvc)).toBe(true);
    expect(container.getAll(types.FCMPushNotificationClient)).toHaveLength(1);
  });
});
