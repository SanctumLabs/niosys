import Result from '@utils/monad/Result';
import Entity from '@core/entities/Entity';

interface DeviceProps {
  token: string;
  type: string;
  lastLoggedInAt: Date;
  createdOn?: Date;
  updatedOn?: Date;
}

export default class UserDevice extends Entity<DeviceProps> {
  private constructor(props: DeviceProps) {
    super(props);
  }

  get id(): string {
    return this._id.toValue();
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

  public static create(props: DeviceProps): Result<UserDevice> {
    if (!props.token || !props.type) {
      return Result.fail<UserDevice>(`Device is not valid`);
    } else {
      return Result.ok<UserDevice>(
        new UserDevice({
          ...props,
          createdOn: props.createdOn ? props.createdOn : new Date(),
          updatedOn: props.updatedOn ? props.updatedOn : new Date(),
        }),
      );
    }
  }
}
