import Mapper from '@core/adapters/Mapper';
import Notification from '@modules/notification/domain/entities';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import { NotificationModel } from './Notification.model';
import { User } from '@users/domain/entities';

export default class NotificationMapper implements Mapper<NotificationModel, Notification> {
  map(entity: NotificationModel): Notification {
    const { id, user, email, sms, push, attempts, status, createdOn, publishedAt } = entity;

    const u = User.create({ emails: [user.email], devices: user.deviceTokens });

    if (u.isFailure) {
      throw new Error('failed to map to notification');
    }

    u.getValue();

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
