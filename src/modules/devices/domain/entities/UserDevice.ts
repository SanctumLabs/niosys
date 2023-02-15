import Result from '@core/utils/monad/Result';
import Entity from '@core/domain/entities/Entity';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import Guard from '@core/utils/validators/Guard';

type DeviceProps = {
  token: string;
  type: string;
  lastLoggedInAt: Date;
  userId: string;
  createdOn?: Date;
  updatedOn?: Date;
};

export default class UserDevice extends Entity<DeviceProps> {
  private constructor(props: DeviceProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: DeviceProps, id?: UniqueEntityId): Result<UserDevice> {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.token, argumentName: 'token' },
      { argument: props.type, argumentName: 'type' },
      { argument: props.lastLoggedInAt, argumentName: 'lastLoggedInAt' },
      { argument: props.userId, argumentName: 'userId' },
    ]);

    if (!entityResult.succeeded) {
      return Result.fail<UserDevice>(entityResult.message);
    }

    if (!props.token) {
      return Result.fail<UserDevice>(`device token ${props.token} must be defined`);
    }

    if (!props.type) {
      return Result.fail<UserDevice>(`device type ${props.type} must be defined`);
    }

    if (!props.userId) {
      return Result.fail<UserDevice>(`userId ${props.userId} must be defined`);
    }

    if (props.lastLoggedInAt > new Date()) {
      return Result.fail<UserDevice>(
        `lastLoggedInAt ${props.lastLoggedInAt} can not be set in the future`,
      );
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
}
