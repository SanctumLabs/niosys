/**
 * Push Preference Model represents a push preference record in the database
 */
import { Column  } from 'typeorm';
import BasePreferenceDocumentEntity from './BasePreference.model';

export default class PushPreferenceModel extends BasePreferenceDocumentEntity {
  @Column({
    name: 'uid',
    type: 'varchar',
  })
  uid!: string;

  @Column({
    name: 'device_token',
    type: 'varchar',
    unique: true
  })
  deviceToken!: string;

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
