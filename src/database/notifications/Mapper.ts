import Mapper from '@core/adapters/Mapper';
import Notification from 'modules/notification/domain/entities';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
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
