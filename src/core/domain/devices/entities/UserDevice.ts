import Result from '@utils/monad/Result';
import Entity from '@core/entities/Entity';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import Guard from '@utils/validators/Guard';

interface DeviceProps {
  token: string;
  type: string;
  lastLoggedInAt: Date;
  userId: string;
  createdOn?: Date;
  updatedOn?: Date;
}

export default class UserDevice extends Entity<DeviceProps> {
  private constructor(props: DeviceProps, id?: UniqueEntityId) {
    super(props, id);
  }

  get id(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.entity.userId;
  }

  get token(): string {
    return this.entity.token;
  }

  get type(): string {
    return this.entity.type;
  }

  get lastLoggedInAt(): Date {
    return this.entity.lastLoggedInAt;
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }

  public static create(props: DeviceProps, id?: UniqueEntityId): Result<UserDevice> {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.token, argumentName: 'token' },
      { argument: props.type, argumentName: 'type' },
      { argument: props.userId, argumentName: 'userId' },
    ]);

    if (!entityResult.succeeded) {
      return Result.fail<UserDevice>(entityResult.message);
    }

    return Result.ok<UserDevice>(
      new UserDevice(
        {
          ...props,
          createdOn: props.createdOn ? props.createdOn : new Date(),
          updatedOn: props.updatedOn ? props.updatedOn : new Date(),
        },
        id,
      ),
    );
  }
}
