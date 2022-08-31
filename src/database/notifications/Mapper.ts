import Mapper from '@core/adapters/Mapper';
import Notification from '@core/domain/notifications/entities';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import { NotificationModel } from './Notification.model';

export default class DeviceMapper implements Mapper<NotificationModel, Notification> {
  map(entity: NotificationModel): Notification {
    const { id, user, email, sms, push, attempts, status, createdOn, publishedAt } = entity;

    return Notification.create(
      {
        user,
        email,
        sms,
        push,
        attempts,
        status,
        createdOn,
        publishedAt,
      },
      new UniqueEntityId(id),
    );
  }
}
