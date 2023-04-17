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
      createdOn: new Date(),
      updatedOn: new Date(),
    },
  ],
  smsPrefs = [
    {
      notificationType: faker.word.noun(),
      enabled: faker.datatype.boolean(),
      phoneNumber: faker.phone.number('+48 91 ### ## ##'),
      createdOn: new Date(),
      updatedOn: new Date(),
    },
  ],
  pushPrefs = [
    {
      notificationType: faker.word.noun(),
      enabled: faker.datatype.boolean(),
      deviceToken: faker.datatype.uuid(),
      createdOn: new Date(),
      updatedOn: new Date(),
    },
  ],
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  userId?: string;
  emailPrefs?:
    | {
        notificationType: string;
        enabled: boolean;
        email: string;
        createdOn?: Date;
        updatedOn?: Date;
      }[]
    | undefined;
  smsPrefs?:
    | {
        notificationType: string;
        enabled: boolean;
        phoneNumber: string;
        createdOn?: Date;
        updatedOn?: Date;
      }[]
    | undefined;
  pushPrefs?:
    | {
        notificationType: string;
        enabled: boolean;
        deviceToken: string;
        createdOn?: Date;
        updatedOn?: Date;
      }[]
    | undefined;
  createdOn?: Date;
  updatedOn?: Date;
}): UserPreferences => {
  const userPrefsId = new UniqueEntityId(id);

  const userPrefs = UserPreferences.create(
    {
      userId,
      emailPreferences: emailPrefs,
      smsPreferences: smsPrefs,
      pushPreferences: pushPrefs,
      createdOn,
      updatedOn,
    },
    userPrefsId,
  );

  return userPrefs;
};
