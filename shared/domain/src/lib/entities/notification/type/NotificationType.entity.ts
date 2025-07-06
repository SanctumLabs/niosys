import { Entity, EntityTimestampProps, UniqueEntityId } from "@entities";

type NotificationTypeProps = {
  name: string;
  description?: string | undefined;
} & Partial<EntityTimestampProps>;

export default class NotificationTypeEntity extends Entity<NotificationTypeProps> {
  private constructor(props: NotificationTypeProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(
    props: NotificationTypeProps,
    id?: UniqueEntityId
  ): NotificationTypeEntity {
    const {
      name,
      description,
      createdAt,
      updatedAt,
      deletedAt,
    } = props;

    return new NotificationTypeEntity(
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
