import { Entity, UniqueEntityId } from '@entities';
import { Guard } from '@utils';
import { DeliveryStatus } from '../notification';

type PushNotificationProps = {
  token: string;
  title: string;
  message: string;
  createdOn?: Date;
  updatedOn?: Date;
  status?: DeliveryStatus;
};

export default class PushNotificationEntity extends Entity<PushNotificationProps> {
  private constructor(props: PushNotificationProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: PushNotificationProps, id?: UniqueEntityId): PushNotificationEntity {
    const { token, title, message, createdOn, updatedOn, status } = props;
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: token, argumentName: 'token' },
      { argument: title, argumentName: 'title' },
      { argument: message, argumentName: 'message' },
    ]);

    if (!entityResult.succeeded) {
      throw new Error(entityResult.message);
    }

    if (!token) {
      throw new Error(`Invalid device token ${token}`);
    }

    if (!title) {
      throw new Error(`Invalid notification title ${title}`);
    }

    if (!message) {
      throw new Error(`Invalid notification message ${message}`);
    }

    return new PushNotificationEntity(
      {
        ...props,
        status: status || DeliveryStatus.UNKNOWN,
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || new Date(),
      },
      id,
    );
  }

  get id(): string {
    return this._id.toValue();
  }

  get token(): string {
    return this.entity.token;
  }

  get title(): string {
    return this.entity.title;
  }

  get message(): string {
    return this.entity.message;
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }

  get status(): DeliveryStatus {
    return this.entity.status || DeliveryStatus.UNKNOWN;
  }
}
