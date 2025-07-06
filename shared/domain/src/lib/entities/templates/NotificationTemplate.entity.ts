import { Guard } from '@utils';
import { NotificationChannel } from '../notification';
import NotificationTemplateVersionEntity from './NotificationTemplateVersion.entity';
import { Entity, EntityTimestampProps, UniqueEntityId } from '@entities';
import { NotificationType } from '../notification/type';

type NotificationTemplateProps = {
  notificationType: NotificationType;
  notificationChannel: NotificationChannel;
  name: string;
  // if the notification channel is email, then the subject field is required
  subject?: string | undefined;
  // content will be the content of the template, which will contain the placeholders
  content: string;
  currentVersion?: number;
  // if language is not provided, defaults to en
  language?: string;
  // only populated when the template is created
  notificationTypeId?: UniqueEntityId;
  variables: string[];
  versions?: NotificationTemplateVersionEntity[];
} & Partial<EntityTimestampProps>;

/**
 * Defines a notification template entity in the system
 */
export default class NotificationTemplateEntity extends Entity<NotificationTemplateProps> {
  private constructor(props: NotificationTemplateProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(
    props: NotificationTemplateProps,
    id?: UniqueEntityId
  ): NotificationTemplateEntity {
    const {
      notificationChannel,
      notificationType,
      name,
      subject,
      content,
      currentVersion: version,
      language,
      variables,
      notificationTypeId,
      createdAt,
      updatedAt,
      deletedAt,
    } = props;

    const result = Guard.againstNullOrUndefinedBulk([
      { argument: name, argumentName: 'name' },
      { argument: content, argumentName: 'content' },
      { argument: notificationType, argumentName: 'notificationType' },
    ]);

    if (!result.succeeded) {
      throw new Error(result.message);
    }

    if (notificationChannel === NotificationChannel.Email && !subject) {
      throw new Error('Subject is required for email notifications');
    }

    return new NotificationTemplateEntity(
      {
        notificationType: notificationType.toLowerCase(),
        notificationChannel,
        notificationTypeId,
        name,
        subject,
        content,
        currentVersion: version,
        language,
        variables,
        createdAt,
        updatedAt,
        deletedAt,
      },
      id
    );
  }

  get id(): string {
    return this._id.toValue();
  }

  get notificationTypeId(): string | undefined {
    return this.props.notificationTypeId?.toValue();
  }

  get notificationType(): string {
    return this.props.notificationType.toLowerCase();
  }
  
  get notificationChannel(): NotificationChannel {
    return this.props.notificationChannel;
  }

  get name(): string {
    return this.props.name;
  }

  get subject(): string | undefined {
    return this.props.subject;
  }

  get content(): string {
    return this.props.content;
  }

  get currentVersion(): number | undefined {
    return this.props.currentVersion;
  }

  get language(): string | undefined {
    return this.props.language;
  }

  get variables(): string[] {
    return this.props.variables;
  }

  get versions(): NotificationTemplateVersionEntity[] | undefined {
    return this.props.versions;
  }
}
