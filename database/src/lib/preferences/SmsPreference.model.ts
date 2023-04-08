/**
 * Email Preference Model represents an email preference record in the database
 */
import { Column } from 'typeorm';
import BasePreferenceDocumentEntity from './BasePreference.model';

export default class SmsPreferenceModel extends BasePreferenceDocumentEntity {
  @Column({
    name: 'uid',
    type: 'varchar',
  })
  uid!: string;

  @Column({
    name: 'phone_number',
    type: 'varchar',
    unique: true
  })
  phoneNumber!: string;

  @Column({
    name: 'enabled',
    type: 'bool',
  })
  enabled!: boolean;

  @Column({
    name: 'notification_type',
    type: 'varchar',
  })
  notificationType!: string;
}
