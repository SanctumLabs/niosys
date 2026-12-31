import { AggregateRoot, UniqueEntityId, Name } from '@entities';
import { Guard, convertArrayToMap } from '@utils';
import UserDevice from './UserDevice';
import UserEmail from './UserEmail';
import UserPhone from './UserPhone';
import UserPreferences from './UserPreferences';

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
  preferences?: UserPreferences;
};

export default class User extends AggregateRoot<UserProps> {
  private constructor(props: UserProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: UserProps, id?: UniqueEntityId): User {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.name.firstName, argumentName: 'firstName' },
      { argument: props.name.lastName, argumentName: 'lastName' },
      { argument: props.emails, argumentName: 'emails' },
    ]);

    if (!entityResult.succeeded) {
      throw new Error(`Failed to create User ${entityResult.message}`);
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

    return user;
  }

  get uid(): string {
    return this._id.toValue();
  }

  get fullName(): string {
    const { firstName, middleName, lastName } = this.entity.name;
    return [firstName.value, middleName?.value, lastName.value].filter(Boolean).join(' ');
  }

  get firstName(): string {
    return this.entity.name.firstName.value;
  }

  get middleName(): string | undefined {
    return this.entity.name.middleName?.value;
  }

  get lastName(): string {
    return this.entity.name.lastName.value;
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

  get preferences(): UserPreferences | undefined {
    return this.entity.preferences;
  }
}
