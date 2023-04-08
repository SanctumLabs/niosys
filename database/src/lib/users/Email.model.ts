import UserModel from './User.model';
import { Column, Entity, ManyToOne } from 'typeorm';
import BaseEntity from '../BaseEntity';

@Entity({
  name: 'emails',
})
export default class EmailModel extends BaseEntity {
  @Column({ name: 'address', type: 'varchar', unique: true })
  address!: string;

  @Column({ name: 'is_primary', type: 'boolean' })
  isPrimary!: boolean;

  @ManyToOne(() => UserModel, (user) => user.emails, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  user!: UserModel;
}
