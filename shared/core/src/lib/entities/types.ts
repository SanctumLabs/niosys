/**
 * EntityTimestampProps is a type that defines the properties that are common to all entities.
 * These properties are createdAt, updatedAt, and deletedAt.
 * These properties are readonly and are set when the entity is created, updated, or deleted.
 * The reason for this is to ensure that we have a record of when the entity was created, updated, or deleted.
 * This is useful for auditing and tracking changes to the entity.
 * @type {EntityTimestampProps}
 * @property {Date} createdAt - the date the entity was created
 * @property {Date} updatedAt - the date the entity was last updated
 * @property {Date} deletedAt - the date the entity was deleted
 */
export type EntityTimestampProps = {
  createdAt?: Date | null | undefined;
  updatedAt?: Date | null | undefined;
  deletedAt?: Date | null | undefined;
}
