import { Entity, EntityTimestampProps, UniqueEntityId } from "@entities";

type NotificationTypeChannelProps = {
  id?: number;
  channelId: string;
  typeId: string;
} & Partial<EntityTimestampProps>;

export default class NotificationTypeChannelEntity extends Entity<NotificationTypeChannelProps> {
  private constructor(props: NotificationTypeChannelProps, uniqueId?: UniqueEntityId) {
    super(props, uniqueId);
  }

  public static create(
    props: NotificationTypeChannelProps,
    uniqueId?: UniqueEntityId
  ): NotificationTypeChannelEntity {
    const {
      id,
      channelId: notificationChannelId,
      typeId: notificationTypeId,
      createdAt,
      updatedAt,
      deletedAt,
    } = props;

    return new NotificationTypeChannelEntity(
      {
        id,
        channelId: notificationChannelId,
        typeId: notificationTypeId,
        createdAt: createdAt || new Date(),
        updatedAt: updatedAt || new Date(),
        deletedAt: deletedAt || new Date(),
      },
      uniqueId
    );
  }

  get id(): number | undefined {
    return this.props.id;
  }
  
  get uniqueId(): string {
    return this._id.toValue();
  }

  get channelId(): string {
    return this.props.channelId;
  }

  get typeId(): string {
    return this.props.typeId;
  }
}
