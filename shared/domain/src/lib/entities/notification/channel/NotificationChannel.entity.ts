import { Entity, EntityTimestampProps, UniqueEntityId } from "@entities";

type NotificationChannelProps = {
  name: string;
  description?: string | undefined;
} & Partial<EntityTimestampProps>;

export default class NotificationChannelEntity extends Entity<NotificationChannelProps> {
  private constructor(props: NotificationChannelProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(
    props: NotificationChannelProps,
    id?: UniqueEntityId
  ): NotificationChannelEntity {
    const {
      name,
      description,
      createdAt,
      updatedAt,
      deletedAt,
    } = props;

    return new NotificationChannelEntity(
      {
        name,
        description,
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

  get name(): string {
    return this.props.name;
  }

  get description(): string | undefined {
    return this.props.description;
  }
}
