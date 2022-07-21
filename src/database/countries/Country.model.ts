import { BaseEntity } from "@database/BaseEntity";
import { Column, Entity } from "typeorm";

@Entity({
    name: 'countries'
})
export class CountryModel extends BaseEntity {
    @Column({ type: "int" })
    code: number

    @Column({
        type: 'varchar',
    })
    name: string

    @Column({
        type: 'varchar',
    })
    continent: string
}
