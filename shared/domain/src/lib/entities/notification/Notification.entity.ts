import { AggregateRoot, UniqueEntityId } from '@entities';
import { Guard } from '@utils';
import { CommonNotificationProps } from '../types';
import DeliveryAttemptEntity from '../delivery';

export type NotificationEntityProps = {
} & CommonNotificationProps;

export default class NotificationEntity extends AggregateRoot<NotificationEntityProps> {
  constructor(props: NotificationEntityProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: NotificationEntityProps, id?: UniqueEntityId): NotificationEntity {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.userId, argumentName: 'userId' },
      { argument: props.type, argumentName: 'type' },
    ]);

    if (!entityResult.succeeded) {
      throw new Error(entityResult.message);
    }

    return new NotificationEntity(
      {
        ...props,
      },
      id,
    );
  }

  get nid(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.props.userId.toValue();
  }

  get type(): string {
    return this.props.type;
  }

  get attempts(): number {
    return this.props.attempts?.length || 0;
  }

  updateAttempts(newAttempt: DeliveryAttemptEntity): void {
    this.props.attempts?.push(newAttempt);
  }
}
