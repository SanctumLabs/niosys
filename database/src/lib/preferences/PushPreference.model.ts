/**
 * Push Preference Model represents a push preference record in the database
 */
import BasePreferenceDocumentEntity from './BasePreference.model';

type PushPreferenceModel = {
  deviceToken: string;
} & BasePreferenceDocumentEntity

export default PushPreferenceModel;
