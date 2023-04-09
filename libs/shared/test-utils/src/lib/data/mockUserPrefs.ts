import { faker } from '@faker-js/faker';
import { UniqueEntityId } from '@entities';
import { UserPreferences } from '@domain';

export const createMockUserPrefs = ({
  id = faker.datatype.uuid(),
  userId = faker.datatype.uuid(),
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
      deviceToken: faker.datatype.uuid(),
    },
  ],
}: {
  id?: string;
  userId?: string;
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
        deviceToken: string;
      }[]
    | undefined;
}): UserPreferences => {
  const userPrefsId = new UniqueEntityId(id);

  const userPrefs = UserPreferences.create(
    {
      userId,
      emailPreferences: emailPrefs,
      smsPreferences: smsPrefs,
      pushPreferences: pushPrefs,
    },
    userPrefsId,
  );

  return userPrefs;
};
