/**
 * UserPreference Model that maps directly to underlying storage's implementation of a record
 */
import { Column, Entity } from 'typeorm';
import { BaseEntity } from '@core/database/BaseEntity';
import { NotificationChannel } from '@modules/notification/domain/entities/Notification.types';

@Entity({
  name: 'user_preferences',
})
export default class UserPreferenceModel extends BaseEntity {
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

  @Column({
    name: 'channel',
    type: 'enum',
  })
  channel!: NotificationChannel;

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

  @Column({
    name: 'email',
    type: 'varchar',
    nullable: true,
  })
  email: string | undefined;

  @Column({
    name: 'phone_number',
    type: 'varchar',
    nullable: true,
  })
  phoneNumber: string | undefined;

  @Column({
    name: 'device',
    type: 'varchar',
    nullable: true,
  })
  device: string | undefined;
}
