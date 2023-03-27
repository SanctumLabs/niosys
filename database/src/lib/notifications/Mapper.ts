import { UniqueEntityId } from '@entities';
import { NotificationModel } from './Notification.model';
import { User, UserEmail, UserDevice, Notification } from '@domain';
import { Mapper } from '@core';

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

    // const userDeviceResults = user.deviceTokens?.map((device) => {
    //   UserDevice.create({
    //     token: device,
    //   });
    // });

    // const u = User.create({
    //   emails: [userEmail],
    //   devices: user.deviceTokens,
    // });

    // if (u.isFailure) {
    //   throw new Error('failed to map to notification');
    // }

    // u.getValue();
    throw new Error('Not implemented yet')
    // return Notification.create(
    //   {
    //     user,
    //     email,
    //     sms,
    //     push,
    //     attempts,
    //     status,
    //     createdOn,
    //     publishedAt,
    //   },
    //   new UniqueEntityId(id),
    // );
  }
}
