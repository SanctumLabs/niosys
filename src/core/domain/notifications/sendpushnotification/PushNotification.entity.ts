import Entity from '@core/entities/Entity';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import Guard from '@utils/validators/Guard';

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
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.token, argumentName: 'token' },
      { argument: props.title, argumentName: 'title' },
      { argument: props.message, argumentName: 'message' },
    ]);

    if (!entityResult.succeeded) {
      throw new Error(entityResult.message);
    }

    if (!props.token) {
      throw new Error(`Invalid device token ${props.token}`);
    }

    if (!props.title) {
      throw new Error(`Invalid notification title ${props.title}`);
    }

    if (!props.message) {
      throw new Error(`Invalid notification message ${props.message}`);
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
