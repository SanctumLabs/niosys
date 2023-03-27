import { CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export default abstract class BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn({ name: 'created_on' })
  createdOn!: Date;

  @UpdateDateColumn({ name: 'updated_on' })
  updatedOn!: Date;
}
