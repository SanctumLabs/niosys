import UniqueEntityId from '@core/entities/UniqueEntityId';
import Result from '@utils/monad/Result';
import Guard from '@utils/validators/Guard';
import Entity from '@core/entities/Entity';

type Preferences = {
  notificationType: string;
  state: boolean;
};

type EmailPreference = Preferences & {
  email: string;
};

type SmsPreference = Preferences & {
  phoneNumber: string;
};

export type UserPreferencesProps = {
  userId: string;
  emailPreferences: EmailPreference;
  smsPreferences: SmsPreference;
  pushPreferences: Preferences;
  createdOn?: Date;
  updatedOn?: Date;
};

export default class UserPreferences extends Entity<UserPreferencesProps> {
  private constructor(props: UserPreferencesProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: UserPreferencesProps, id?: UniqueEntityId): Result<UserPreferences> {
    const entityResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.userId, argumentName: 'userId' },
      { argument: props.emailPreferences, argumentName: 'emailPreferences' },
      { argument: props.smsPreferences, argumentName: 'smsPreferences' },
      { argument: props.pushPreferences, argumentName: 'pushPreferences' },
    ]);

    if (!entityResult.succeeded) {
      return Result.fail<UserPreferences>(entityResult.message);
    } else {
      const userPreferences = new UserPreferences(
        {
          ...props,
          createdOn: props.createdOn ? props.createdOn : new Date(),
          updatedOn: props.updatedOn ? props.updatedOn : new Date(),
        },
        id,
      );

      return Result.ok<UserPreferences>(userPreferences);
    }
  }

  get id(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.entity.userId;
  }

  get emailPreferences(): Preferences {
    return this.entity.emailPreferences;
  }

  get smsPreferences(): Preferences {
    return this.entity.smsPreferences;
  }

  get pushPreferences(): Preferences {
    return this.entity.pushPreferences;
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }
}
