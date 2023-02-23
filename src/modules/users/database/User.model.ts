import { Column, Entity, OneToMany } from 'typeorm';
import { DeviceModel } from '@modules/devices/database/Device.model';
import { PhoneModel } from '@modules/users/database/Phone.model';
import { EmailModel } from '@modules/users/database/Email.model';
import { BaseEntity } from '@core/database/BaseEntity';

@Entity({
  name: 'users',
})
export class UserModel extends BaseEntity {
  @Column({
    name: 'user_id',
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

  @OneToMany(() => EmailModel, (email) => email.user, { cascade: true })
  emails!: EmailModel[];

  @OneToMany(() => DeviceModel, (device) => device.user, { cascade: true })
  devices!: DeviceModel[];

  @OneToMany(() => PhoneModel, (phone) => phone.user, { cascade: true })
  phones!: PhoneModel[];
}
