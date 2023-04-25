import { Column, Entity, ManyToOne } from 'typeorm';
import BaseEntity from '../BaseEntity';
import UserModel from '../users/User.model';

@Entity({
  name: 'devices',
})
export default class DeviceModel extends BaseEntity {
  @Column({ name: 'device_id', type: 'varchar', unique: true })
  deviceId!: string;

  @Column({ name: 'device_token', type: 'varchar', unique: true })
  token!: string;

  @Column({ name: 'device_type', type: 'varchar' })
  type!: string;

  @Column({ name: 'last_logged_in_at', type: 'timestamp' })
  lastLoggedInAt!: Date;

  @ManyToOne(() => UserModel, (user) => user.devices, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  user!: UserModel;
}
