import Entity from '@core/domain/entities/Entity';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import Guard from '@core/utils/validators/Guard';

type PushNotificationProps = {
  token: string;
  title: string;
  message: string;
};

export default class PushNotificationEntity extends Entity<PushNotificationProps> {
  private constructor(props: PushNotificationProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: PushNotificationProps, id?: UniqueEntityId): PushNotificationEntity {
    const { token, title, message } = props;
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

    return new PushNotificationEntity(props, id);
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
}
