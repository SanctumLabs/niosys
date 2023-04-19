import { AggregateRoot, UniqueEntityId } from '@entities';
import { Guard } from '@utils';
import { Email } from '../email';
import { PushNotificationEntity } from '../pn';
import { Sms } from '../sms';

type EmailNotification = {
  email: Email;
  status: 'pending' | 'delivered' | 'failed' | 'received';
};

type SmsNotification = {
  sms: Sms;
  status: 'pending' | 'delivered' | 'failed' | 'received';
};

type PushNotification = {
  push: PushNotificationEntity;
  status: 'pending' | 'delivered' | 'failed' | 'received';
};

type NotificationProps = {
  userId: string;
  type: string;
  channels: {
    email: EmailNotification;
    sms?: SmsNotification;
    push?: PushNotification;
  };
  attempts?: number;
  createdOn?: Date;
  updatedOn?: Date;
};

export default class Notification extends AggregateRoot<NotificationProps> {
  private constructor(props: NotificationProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: NotificationProps, id?: UniqueEntityId): Notification {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.userId, argumentName: 'userId' },
      { argument: props.type, argumentName: 'type' },
    ]);

    if (!entityResult.succeeded) {
      throw new Error(entityResult.message);
    }

    const {
      channels: { email, sms, push },
    } = props;

    if (!email && !sms && !push) {
      throw new Error(
        `Invalid Notification. Empty for sms, email & push. Notification will not be sent. At least 1 type must exist`,
      );
    }

    return new Notification(
      {
        ...props,
        attempts: 0,
        createdOn: props.createdOn ? props.createdOn : new Date(),
      },
      id,
    );
  }

  get nid(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.entity.userId;
  }

  get type(): string {
    return this.entity.type;
  }

  get email(): EmailNotification {
    return this.entity.channels.email;
  }

  get sms(): SmsNotification | undefined {
    return this.entity.channels.sms;
  }

  get push(): PushNotification | undefined {
    return this.entity.channels.push;
  }

  get attempts(): number {
    return this.entity.attempts || 0;
  }

  updateAttempts(newAttempts: number): void {
    this.entity.attempts = newAttempts;
  }

  get createdOn(): Date | null | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | null | undefined {
    return this.entity.updatedOn;
  }
}
