import every from 'lodash/every';
import { Entity, UniqueEntityId } from '@entities';
import { Guard, Result, isEmailValid, isPhoneValid } from '@utils';

type Preferences = {
  notificationType: string;
  enabled: boolean;
};

type EmailPreference = Preferences & {
  email: string;
};

type SmsPreference = Preferences & {
  phoneNumber: string;
};

type PushPreference = Preferences & {
  deviceToken: string;
};

export type UserPreferencesProps = {
  userId: string;
  emailPreferences: EmailPreference[];
  smsPreferences?: SmsPreference[];
  pushPreferences?: PushPreference[];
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
    }

    const { emailPreferences, smsPreferences, pushPreferences } = props;

    emailPreferences.forEach((emailPref) => {
      const { email } = emailPref;
      if (!isEmailValid(email)) {
        throw Error(`EmailPreference contains invalid email ${email}`);
      }
    });

    if (smsPreferences) {
      smsPreferences.forEach((smsPref) => {
        const { phoneNumber } = smsPref;
        if (!isPhoneValid(phoneNumber)) {
          throw Error(`SmsPreference contains invalid phone number ${phoneNumber}`);
        }
      });
    }

    if (pushPreferences) {
      const validDeviceTokens = every(
        pushPreferences,
        (pushPref) => pushPref.deviceToken.length !== 0,
      );

      if (!validDeviceTokens) {
        throw Error(`PushPreference contains invalid device tokens`);
      }
    }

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

  get id(): string {
    return this._id.toValue();
  }

  get userId(): string {
    return this.entity.userId;
  }

  get emailPreferences(): EmailPreference[] {
    return this.entity.emailPreferences;
  }

  get smsPreferences(): SmsPreference[] | undefined {
    return this.entity.smsPreferences;
  }

  get pushPreferences(): PushPreference[] | undefined {
    return this.entity.pushPreferences;
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }
}
