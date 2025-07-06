import { Entity, EntityTimestampProps, UniqueEntityId } from "@entities";

type MetadataProps = {
  notificationId: UniqueEntityId;
  key: string;
  value: any;
} & Partial<EntityTimestampProps>;

export default class MetadataEntity extends Entity<MetadataProps> {
  private constructor(props: MetadataProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(
    props: MetadataProps,
    id?: UniqueEntityId
  ): MetadataEntity {
    const {
      notificationId,
      key,
      value,
      createdAt,
      updatedAt,
      deletedAt,
    } = props;

    return new MetadataEntity(
      {
        notificationId,
        key,
        value,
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

  get key(): string {
    return this.props.key;
  }

  get value(): any {
    return this.props.value;
  }
}
