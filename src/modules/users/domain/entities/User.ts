import AggregateRoot from '@core/domain/entities/AggregateRoot';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import Result from '@core/utils/monad/Result';
import Name from '@core/domain/entities/Name';
import UserDevice from '@modules/devices/domain/entities/UserDevice';
import { convertArrayToMap } from '@utils/utils';
import Guard from '@core/utils/validators/Guard';
import UserEmail from './UserEmail';
import UserPhone from './UserPhone';

type FullName = {
  firstName: Name;
  middleName?: Name;
  lastName: Name;
};

export type UserProps = {
  name: FullName;
  emails: UserEmail[];
  phoneNumbers?: UserPhone[];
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
      { argument: props.emails, argumentName: 'emails' },
    ]);

    if (!entityResult.succeeded) {
      return Result.fail<User>(entityResult.message);
    }

    const { emails } = props;

    if (emails.length === 0) {
      throw new Error('User must have at least 1 email address, found 0');
    }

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

  get uid(): string {
    return this._id.toValue();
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

  get emails(): UserEmail[] {
    return this.entity.emails;
  }

  get emailMap(): Record<string, UserEmail | undefined> {
    return convertArrayToMap(this.entity.emails, 'value');
  }

  get phoneNumbers(): UserPhone[] | undefined {
    return this.entity.phoneNumbers;
  }

  get phoneMap(): Record<string, UserPhone | undefined> {
    const { phoneNumbers } = this.entity;
    if (phoneNumbers) {
      return convertArrayToMap(phoneNumbers, 'value');
    }
    return {};
  }

  get devices(): UserDevice[] {
    return this.entity.devices;
  }

  get deviceMap(): Record<string, UserDevice | undefined> {
    const { devices } = this.entity;
    return convertArrayToMap(devices, 'token');
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }
}
