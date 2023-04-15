import { faker } from '@faker-js/faker';
import { UserPreferenceModel } from '../../preferences';
import { convertArrayToMap } from '@utils';

export const createMockUserPrefsModel = ({
    createdOn = new Date(),
    updatedOn = new Date(),
    userId = faker.datatype.uuid(),
    identifier = faker.datatype.uuid(),
    emailPrefs = [
      {
        createdOn: new Date(),
        updatedOn: new Date(),    
        notificationType: faker.word.noun(),
        enabled: faker.datatype.boolean(),
        email: faker.internet.email(),
      },
    ],
    smsPrefs = [
      {
        createdOn: new Date(),
        updatedOn: new Date(),    
        notificationType: faker.word.noun(),
        enabled: faker.datatype.boolean(),
        phoneNumber: faker.phone.number('+48 91 ### ## ##'),
      },
    ],
    pushPrefs = [
      {
        createdOn: new Date(),
        updatedOn: new Date(),    
        notificationType: faker.word.noun(),
        enabled: faker.datatype.boolean(),
        deviceToken: faker.datatype.uuid(),
      },
    ],
  }: {
    createdOn?: Date;
    updatedOn?: Date;  
    userId?: string;
    identifier?: string;
    emailPrefs?:
      | {
          createdOn?: Date;
          updatedOn?: Date;      
          notificationType: string;
          enabled: boolean;
          email: string;
        }[]
      | undefined;
    smsPrefs?:
      | {
        createdOn?: Date;
        updatedOn?: Date;      
          notificationType: string;
          enabled: boolean;
          phoneNumber: string;
        }[]
      | undefined;
    pushPrefs?:
      | {
        createdOn?: Date;
        updatedOn?: Date;      
          notificationType: string;
          enabled: boolean;
          deviceToken: string;
        }[]
      | undefined;
  }): UserPreferenceModel => {    

    const userEmailPrefs = emailPrefs.map(({ email, enabled, notificationType, createdOn, updatedOn }) => ({
        email,
        enabled,
        notificationType,
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || new Date(),
    }))
    
    const userPushPrefs = pushPrefs.map(({ deviceToken, enabled, notificationType, createdOn, updatedOn }) => ({
        deviceToken,
        enabled,
        notificationType,
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || new Date(),
    }))

    const userSmsPrefs = smsPrefs.map(({ phoneNumber, enabled, notificationType, createdOn, updatedOn }) => ({
      phoneNumber,
      enabled,
      notificationType,
      createdOn: createdOn || new Date(),
      updatedOn: updatedOn || new Date(),
    }))

    convertArrayToMap(userSmsPrefs, 'phoneNumber')

    return {
      createdOn: createdOn || new Date(),
      updatedOn: updatedOn || new Date(),
      uid: userId,
      identifier,
      emailPreferences: convertArrayToMap(userEmailPrefs, 'email'),
      pushPreferences: convertArrayToMap(userPushPrefs, 'deviceToken'),
      smsPreferences: convertArrayToMap(userSmsPrefs, 'phoneNumber'),      
    };
  };
  