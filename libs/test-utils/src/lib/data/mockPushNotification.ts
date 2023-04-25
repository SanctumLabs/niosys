import { faker } from '@faker-js/faker';
import { DeliveryStatus, PushNotificationEntity } from '@domain';
import { UniqueEntityId } from '@entities';

export const createMockPushNotification = ({
  id = faker.datatype.uuid(),
  token = faker.datatype.uuid(),
  title = faker.word.noun(),
  message = faker.lorem.sentence(),
  status = faker.helpers.arrayElement<DeliveryStatus>([
    DeliveryStatus.DELIVERED,
    DeliveryStatus.FAILED,
    DeliveryStatus.PENDING,
    DeliveryStatus.RECEIVED,
    DeliveryStatus.UNKNOWN,
  ]),
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  title?: string;
  token?: string;
  message?: string;
  status?: DeliveryStatus;
  createdOn?: Date;
  updatedOn?: Date;
}): PushNotificationEntity => {
  const pnId = new UniqueEntityId(id);

  return PushNotificationEntity.create(
    {
      token,
      title,
      message,
      createdOn,
      updatedOn,
      status,
    },
    pnId,
  );
};
