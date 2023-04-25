import { Column, Entity, OneToMany } from 'typeorm';
import BaseEntity from '../BaseEntity';
import DeviceModel from '../devices/Device.model';
import EmailModel from './Email.model';
import PhoneModel from './Phone.model';

@Entity({
  name: 'users',
})
export default class UserModel extends BaseEntity {
  @Column({
    name: 'uid',
    type: 'varchar',
    unique: true,
  })
  uid!: string;

  @Column({
    type: 'varchar',
    name: 'first_name',
  })
  firstName!: string;

  @Column({
    type: 'varchar',
    name: 'middle_name',
    nullable: true,
  })
  middleName?: string;

  @Column({
    type: 'varchar',
    name: 'last_name',
  })
  lastName!: string;

  @OneToMany(() => EmailModel, (email) => email.user, { cascade: true, onUpdate: 'CASCADE' })
  emails!: EmailModel[];

  @OneToMany(() => DeviceModel, (device) => device.user, { cascade: true, onUpdate: 'CASCADE' })
  devices!: DeviceModel[];

  @OneToMany(() => PhoneModel, (phone) => phone.user, { cascade: true, onUpdate: 'CASCADE' })
  phones!: PhoneModel[];
}
