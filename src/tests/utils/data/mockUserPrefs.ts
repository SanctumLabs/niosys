import { faker } from '@faker-js/faker';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import UserPreferences from '@modules/users/domain/entities/UserPreferences';

export const createMockUserPrefs = ({
  id = faker.datatype.uuid(),
  emailPrefs = [
    {
      notificationType: faker.word.noun(),
      enabled: faker.datatype.boolean(),
      email: faker.internet.email(),
    },
  ],
  smsPrefs = [
    {
      notificationType: faker.word.noun(),
      enabled: faker.datatype.boolean(),
      phoneNumber: faker.phone.number('+48 91 ### ## ##'),
    },
  ],
  pushPrefs = [
    {
      notificationType: faker.word.noun(),
      enabled: faker.datatype.boolean(),
      deviceTokens: [faker.datatype.uuid()],
    },
  ],
}: {
  id?: string;
  emailPrefs?:
    | {
        notificationType: string;
        enabled: boolean;
        email: string;
      }[]
    | undefined;
  smsPrefs?:
    | {
        notificationType: string;
        enabled: boolean;
        phoneNumber: string;
      }[]
    | undefined;
  pushPrefs?:
    | {
        notificationType: string;
        enabled: boolean;
        deviceTokens: string[];
      }[]
    | undefined;
}): UserPreferences => {
  const userId = new UniqueEntityId(id);

  const userPrefsOrError = UserPreferences.create(
    {
      userId: id,
      emailPreferences: emailPrefs,
      smsPreferences: smsPrefs,
      pushPreferences: pushPrefs,
    },
    userId,
  );

  const userPrefs = userPrefsOrError.getValue();
  if (!userPrefs) {
    throw new Error(`Failed to create mock user preferences ${userPrefs}`);
  }

  return userPrefs;
};
