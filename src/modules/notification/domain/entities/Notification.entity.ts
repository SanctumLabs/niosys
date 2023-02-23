import { User } from '@modules/users/domain/entities';
import AggregateRoot from '@core/domain/entities/AggregateRoot';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import Email from '../sendemail/entities/Email.entity';
import PushNotificationEntity from '../sendpushnotification/PushNotification.entity';
import Sms from '../sendsms/entities/Sms.entity';
import Guard from '@core/utils/validators/Guard';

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
  user: User;
  channels: {
    email?: EmailNotification;
    sms?: SmsNotification;
    push?: PushNotification;
  };
  attempts?: number;
  status?: 'pending' | 'delivered' | 'failed' | 'received';
  createdOn?: Date;
  publishedAt: Date;
};

export default class Notification extends AggregateRoot<NotificationProps> {
  private constructor(props: NotificationProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: NotificationProps, id?: UniqueEntityId): Notification {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.user, argumentName: 'user' },
      { argument: props.publishedAt, argumentName: 'publishedAt' },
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
        status: 'pending',
        createdOn: props.createdOn ? props.createdOn : new Date(),
      },
      id,
    );
  }

  get nid(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.entity.user.id.toValue();
  }

  get user(): User {
    return this.entity.user;
  }

  get email(): EmailNotification | undefined {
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

  get status(): 'pending' | 'delivered' | 'failed' | 'received' {
    return this.entity.status || 'pending';
  }

  updateStatus(v: 'pending' | 'delivered' | 'failed' | 'received'): void {
    this.entity.status = v;
  }

  updateAttempts(newAttempts: number): void {
    this.entity.attempts = newAttempts;
  }

  get createdOn(): Date | null | undefined {
    return this.entity.createdOn;
  }

  get publishedAt(): Date {
    return this.entity.publishedAt;
  }
}
