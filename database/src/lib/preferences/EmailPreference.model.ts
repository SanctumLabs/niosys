/**
 * Email Preference Model represents an email preference record in the database
 */
import { Column } from 'typeorm';
import BasePreferenceDocumentEntity from './BasePreference.model';

export default class EmailPreferenceModel extends BasePreferenceDocumentEntity {
  @Column({
    name: 'uid',
    type: 'varchar',
  })
  uid!: string;

  @Column({
    name: 'string',
    type: 'varchar',
    unique: true
  })
  email!: string;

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
