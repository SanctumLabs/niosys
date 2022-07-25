import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn({ name: 'created_on' })
  createdOn!: Date;

  @UpdateDateColumn({ name: 'updated_on' })
  updatedOn!: Date;
}
