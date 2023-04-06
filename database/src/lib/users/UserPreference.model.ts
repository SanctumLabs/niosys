/**
 * UserPreference Model that maps directly to underlying storage's implementation of a record
 */
import { NotificationChannel } from '@domain';
import { Column, Entity, OneToOne } from 'typeorm';
import BaseEntity from '../BaseEntity';
import UserModel from './User.model';

type Preferences = {
  notificationType: string;
  enabled: boolean;
};

type EmailPreference = Preferences & {
  email: string;
};

type SmsPreference = Preferences & {
  phoneNumber: string;
};

type PushPreference = Preferences & {
  deviceToken: string;
};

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
    enum: NotificationChannel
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

  @OneToOne(() => UserModel, (user) => user.preferences)
  user!: UserPreferenceModel
}
