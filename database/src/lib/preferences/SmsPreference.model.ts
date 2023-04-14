/**
 * SMS Preference Model represents an SMS preference record in the database
 */
import BasePreferenceDocumentEntity from './BasePreference.model';

type SmsPreferenceModel = {
  phoneNumber: string;
  enabled: boolean;
  notificationType: string;
} & BasePreferenceDocumentEntity

export default SmsPreferenceModel;