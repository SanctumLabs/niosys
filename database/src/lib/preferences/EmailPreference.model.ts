/**
 * Email Preference Model represents an email preference record in the database
 */
import BasePreferenceDocumentEntity from './BasePreference.model';

type EmailPreferenceModel = {
  email: string;
} & BasePreferenceDocumentEntity

export default EmailPreferenceModel;
