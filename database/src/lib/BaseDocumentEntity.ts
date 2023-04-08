import { CreateDateColumn, ObjectIdColumn, UpdateDateColumn, ObjectID } from 'typeorm';

export default abstract class BaseDocumentEntity {
  @ObjectIdColumn()
  id!: ObjectID;

  @CreateDateColumn({ name: 'created_on' })
  createdOn!: Date;

  @UpdateDateColumn({ name: 'updated_on' })
  updatedOn!: Date;
}
