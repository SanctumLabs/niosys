import AggregateRoot from '@core/entities/AggregateRoot';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import Result from '@utils/monad/Result';
import Guard from '@utils/validators/Guard';
import Name from '@core/entities/Name';
import UserDevice from '@core/domain/devices/entities/UserDevice';
import { UserEmail, UserPhone } from '@core/domain/entities';

type FullName = {
  firstName: Name;
  middleName?: Name;
  lastName: Name;
};

export type UserProps = {
  name: FullName;
  email: UserEmail;
  phoneNumber?: UserPhone;
  devices: UserDevice[];
  createdOn?: Date;
  updatedOn?: Date;
};

export default class User extends AggregateRoot<UserProps> {
  private constructor(props: UserProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: UserProps, id?: UniqueEntityId): Result<User> {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.name.firstName, argumentName: 'firstName' },
      { argument: props.name.lastName, argumentName: 'lastName' },
      { argument: props.email, argumentName: 'email' },
    ]);

    if (!entityResult.succeeded) {
      return Result.fail<User>(entityResult.message);
    } else {
      const user = new User(
        {
          ...props,
          createdOn: props.createdOn ? props.createdOn : new Date(),
          updatedOn: props.updatedOn ? props.updatedOn : new Date(),
        },
        id,
      );

      return Result.ok<User>(user);
    }
  }

  get identifier(): UniqueEntityId {
    return this._id;
  }

  get fullName(): string {
    const { firstName, middleName, lastName } = this.entity.name;
    return `${firstName} ${middleName} ${lastName}`;
  }

  get firstName(): Name {
    return this.entity.name.firstName;
  }

  get middleName(): Name | undefined {
    return this.entity.name.middleName;
  }

  get lastName(): Name {
    return this.entity.name.lastName;
  }

  get email(): UserEmail {
    return this.entity.email;
  }

  get phoneNumber(): UserPhone | undefined{
    return this.entity.phoneNumber;
  }

  get devices(): UserDevice[] {
    return this.entity.devices;
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }
}
