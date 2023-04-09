import { faker } from '@faker-js/faker';
import { UserPreferenceModel } from '../../preferences';
import EmailPreferenceModel from '../../preferences/EmailPreference.model';
import PushPreferenceModel from '../../preferences/PushPreference.model';
import SmsPreferenceModel from '../../preferences/SmsPreference.model';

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
    const userPrefs = new UserPreferenceModel()
    
    userPrefs.createdOn = createdOn
    userPrefs.updatedOn = updatedOn
    userPrefs.uid = userId;
    userPrefs.identifier = identifier;

    const userEmailPrefs = emailPrefs.map(({ email, enabled, notificationType, createdOn, updatedOn }) => {
        const emailPref = new EmailPreferenceModel()
        emailPref.email = email;
        emailPref.enabled = enabled;
        emailPref.notificationType = notificationType;
        emailPref.createdOn = createdOn || new Date();
        emailPref.updatedOn = updatedOn || new Date();

        return emailPref
    })
    
    const userPushPrefs = pushPrefs.map(({ deviceToken, enabled, notificationType, createdOn, updatedOn }) => {
        const pushPref = new PushPreferenceModel()
        pushPref.deviceToken = deviceToken;
        pushPref.enabled = enabled;
        pushPref.notificationType = notificationType;
        pushPref.createdOn = createdOn || new Date();
        pushPref.updatedOn = updatedOn || new Date();

        return pushPref
    })

    const userSmsPrefs = smsPrefs.map(({ phoneNumber, enabled, notificationType, createdOn, updatedOn }) => {
        const smsPref = new SmsPreferenceModel()
        smsPref.phoneNumber = phoneNumber;
        smsPref.enabled = enabled;
        smsPref.notificationType = notificationType;
        smsPref.createdOn = createdOn || new Date();
        smsPref.updatedOn = updatedOn || new Date();

        return smsPref
    })

    userPrefs.emailPrefs = userEmailPrefs;
    userPrefs.pushPrefs = userPushPrefs;
    userPrefs.smsPrefs = userSmsPrefs;

    return userPrefs;
  };
  