import Entity from '@core/entities/Entity';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import { isEmailValid } from '@utils/utils';
import Guard from '@utils/validators/Guard';

type User = {
  id: string;
  email: string;
  phone?: string;
  deviceTokens?: string[];
};

type EmailNotification = {
  from?: {
    email: string;
    name?: string;
  };
  subject: string;
  message: string;
  attachments?: {
    filename: string;
    content: string;
  }[];
  status: 'delivered' | 'failed' | 'pending';
};

type SmsNotification = {
  message: string;
  status: 'delivered' | 'failed' | 'pending';
};

type PushNotification = {
  title: string;
  message: string;
  status: 'delivered' | 'failed' | 'pending';
};

type NotificationProps = {
  user: User;
  email?: EmailNotification;
  sms?: SmsNotification;
  push?: PushNotification;
  attempts: number;
  status: 'delivered' | 'failed' | 'pending';
  createdOn?: Date;
  publishedAt: Date;
};

export default class Notification extends Entity<NotificationProps> {
  private constructor(props: NotificationProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: NotificationProps, id?: UniqueEntityId): Notification {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.user, argumentName: 'user' },
      { argument: props.attempts, argumentName: 'attempts' },
      { argument: props.status, argumentName: 'status' },
      { argument: props.publishedAt, argumentName: 'publishedAt' },
    ]);

    const { email } = props;

    if (email) {
      const { from } = email;
      if (from) {
        const { email: emailAddress } = from;
        if (!isEmailValid(emailAddress)) {
          throw new Error(`Invalid from email address ${emailAddress}`);
        }
      }
    }

    if (!entityResult.succeeded) {
      throw new Error(entityResult.message);
    }

    return new Notification(
      {
        ...props,
        createdOn: props.createdOn ? props.createdOn : new Date(),
      },
      id,
    );
  }

  get id(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.entity.user.id;
  }

  get user(): User {
    return this.entity.user;
  }

  get email(): EmailNotification | undefined {
    return this.entity.email;
  }

  get sms(): SmsNotification | undefined {
    return this.entity.sms;
  }

  get push(): PushNotification | undefined {
    return this.entity.push;
  }

  get attempts(): number {
    return this.entity.attempts;
  }

  get status(): 'delivered' | 'failed' | 'pending' {
    return this.entity.status;
  }

  get createdOn(): Date | null | undefined {
    return this.entity.createdOn;
  }

  get publishedAt(): Date {
    return this.entity.publishedAt;
  }
}
