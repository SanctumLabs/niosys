import { BaseEntity } from '@database/BaseEntity';
import { UserModel } from '@database/users/User.model';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity({
  name: 'phones',
})
export class PhoneModel extends BaseEntity {
  @Column({ name: 'phone_number', type: 'varchar', unique: true })
  number!: string;

  @Column({ name: 'is_primary', type: 'boolean' })
  isPrimary!: boolean;

  @ManyToOne(() => UserModel, (user) => user.phones)
  user!: UserModel;
}
