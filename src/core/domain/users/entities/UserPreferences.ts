import every from 'lodash/every';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import Result from '@utils/monad/Result';
import Guard from '@utils/validators/Guard';
import Entity from '@core/entities/Entity';
import { isEmailValid, isPhoneValid } from '@utils/utils';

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
  deviceTokens: string[];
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
      pushPreferences.forEach((pushPref) => {
        const { deviceTokens } = pushPref;
        const validDeviceTokens = every(deviceTokens, (token) => token.length !== 0);

        if (!validDeviceTokens) {
          throw Error(`PushPreference contains invalid device tokens ${deviceTokens}`);
        }
      });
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
