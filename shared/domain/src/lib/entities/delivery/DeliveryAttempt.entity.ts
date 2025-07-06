import { Entity, EntityTimestampProps, UniqueEntityId } from '@entities';
import NotificationStatus from '../notification/status/NotificationStatus.enum';

type DeliveryAttemptProps = {
  notificationId: UniqueEntityId;
  attemptNumber: number;
  status: NotificationStatus;
  response: string;
  attemptedAt: Date;
} & Partial<EntityTimestampProps>;

export default class DeliveryAttemptEntity extends Entity<DeliveryAttemptProps> {
  private constructor(props: DeliveryAttemptProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(
    props: DeliveryAttemptProps,
    id?: UniqueEntityId
  ): DeliveryAttemptEntity {
    const {
      notificationId,
      attemptNumber,
      status,
      response,
      attemptedAt,
      createdAt,
      updatedAt,
      deletedAt,
    } = props;

    return new DeliveryAttemptEntity(
      {
        notificationId,
        attemptNumber,
        status,
        response,
        attemptedAt,
        createdAt: createdAt || new Date(),
        updatedAt: updatedAt || new Date(),
        deletedAt: deletedAt || new Date(),
      },
      id
    );
  }

  get id(): string {
    return this._id.toValue();
  }

  get notificationId(): string {
    return this.props.notificationId.toValue();
  }

  get attemptNumber(): number {
    return this.props.attemptNumber;
  }

  get status(): NotificationStatus {
    return this.props.status;
  }

  get response(): string {
    return this.props.response
  }

  get attemptedAt(): Date {
    return this.props.attemptedAt
  }
}
