import UserModel from './User.model';
import { Column, Entity, ManyToOne } from 'typeorm';
import BaseEntity from '../BaseEntity';

@Entity({
  name: 'phones',
})
export default class PhoneModel extends BaseEntity {
  @Column({ name: 'phone_number', type: 'varchar', unique: true })
  number!: string;

  @Column({ name: 'is_primary', type: 'boolean' })
  isPrimary!: boolean;

  @ManyToOne(() => UserModel, (user) => user.phones, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  user!: UserModel;
}
