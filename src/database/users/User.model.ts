import { Column, Entity, JoinColumn, OneToMany, OneToOne } from "typeorm";
import { BaseEntity } from "@database/BaseEntity";
import { CountryModel } from "@database/countries/Country.model";
import { DeviceModel } from "@database/devices/Device.model";

@Entity({
    name: 'users'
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
    })
    firstname!: string;

    @Column({
        type: 'varchar',
        nullable: true,
    })
    middlename?: string

    @Column({
        type: 'varchar',
    })
    lastname!: string;

    @Column({
        type: 'varchar',
    })
    email!: string;

    @Column({ name: 'phone_number', type: 'varchar', unique: true, nullable: true })
    phoneNumber?: string

    @OneToMany(() => DeviceModel, (device) => device.user)
    devices!: DeviceModel[];

    @OneToOne(() => CountryModel)
    @JoinColumn({ name: 'country_code', referencedColumnName: 'id' })
    countryCode!: CountryModel;
}
