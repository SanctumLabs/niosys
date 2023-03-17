import Mapper from '@core/adapters/Mapper';
import Notification from '@modules/notification/domain/entities';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import { NotificationModel } from './Notification.model';
import { User, UserEmail } from '@users/domain/entities';
import { UserDevice } from '@modules/devices/domain/entities';

export default class NotificationMapper implements Mapper<NotificationModel, Notification> {
  map(entity: NotificationModel): Notification {
    const { id, user, email, sms, push, attempts, status, createdOn, publishedAt } = entity;

    const userEmailResult = UserEmail.create(user.email);
    if (userEmailResult.errorValue()) {
      throw new Error(`Invalid email ${email} provided`);
    }

    const userEmail = userEmailResult.getValue();
    if (!userEmail) {
      throw new Error(`Failed to get user email value`);
    }

    const userDeviceResults = user.deviceTokens?.map((device) => {
      UserDevice.create({
        token: device,
      });
    });

    const u = User.create({
      emails: [userEmail],
      devices: user.deviceTokens,
    });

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
