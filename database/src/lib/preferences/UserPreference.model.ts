/**
 * UserPreference Model Represents a User Preference record in the database
 */
import BaseDocumentEntity from '../BaseDocumentEntity';
import EmailPreferenceModel from './EmailPreference.model';
import PushPreferenceModel from './PushPreference.model';
import SmsPreferenceModel from './SmsPreference.model';

type UserPreferenceModel = {
  uid: string;
  identifier: string;
  emailPreferences: EmailPreferenceModel[];
  pushPreferences: PushPreferenceModel[];
  smsPreferences: SmsPreferenceModel[];
} & BaseDocumentEntity;

export default UserPreferenceModel;
