import { BaseEntity } from "@database/BaseEntity";
import { UserModel } from "@database/users/User.model";
import { Column, Entity, ManyToOne } from "typeorm";

@Entity({
    name: 'devices'
})
export class DeviceModel extends BaseEntity {
    @Column({ name: 'device_token', type: 'varchar', unique: true })
    deviceToken: string

    @Column({ name: 'last_logged_in_at', type: 'timestamp' })
    lastLoggedInAt: Date

    @ManyToOne(() => UserModel, (user) => user.devices)
    user: UserModel
}
