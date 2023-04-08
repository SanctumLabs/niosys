/**
 * UserPreference Model Represents a User Preference record in the database
 */
import { Column, Entity } from 'typeorm';
import BaseDocumentEntity from '../BaseDocumentEntity';
import EmailPreferenceModel from './EmailPreference.model';
import PushPreferenceModel from './PushPreference.model';
import SmsPreferenceModel from './SmsPreference.model';

@Entity({
  name: 'user_preferences',
})
export default class UserPreferenceModel extends BaseDocumentEntity {
  @Column({
    name: 'uid',
    type: 'varchar',
  })
  uid!: string;

  @Column({
    name: 'identifier',
    type: 'varchar',
    unique: true,
  })
  identifier!: string;

  @Column((type) => EmailPreferenceModel)
  emailPrefs!: EmailPreferenceModel[]

  @Column((type) => PushPreferenceModel)
  pushPrefs!: PushPreferenceModel[];

  @Column((type) => SmsPreferenceModel)
  smsPrefs!: SmsPreferenceModel[];
}
