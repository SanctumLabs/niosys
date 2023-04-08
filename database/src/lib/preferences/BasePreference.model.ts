import { CreateDateColumn, UpdateDateColumn } from 'typeorm';

export default abstract class BasePreferenceDocumentEntity {
  @CreateDateColumn({ name: 'created_on' })
  createdOn!: Date;

  @UpdateDateColumn({ name: 'updated_on' })
  updatedOn!: Date;
}
