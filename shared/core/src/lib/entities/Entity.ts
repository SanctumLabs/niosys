import { EntityTimestampProps } from './types';
import UniqueEntityId from './UniqueEntityId';

const isEntity = <T extends EntityTimestampProps>(v: T | Entity<T>): v is Entity<T> => {
  return v instanceof Entity;
};

/**
 * Entity is a base class for all domain entities.
 * This is an abstact class and cannot be instantiated directly, it can be inherited from to create a new entity.
 *
 * it provides and id property that is readonly, this is a design decision to ensure that once an entity is created, the id can remain unique
 * and immutable. note, that the ID is optional, this is by choice and the reason is to allow for creation and reconstitution.
 * Well, when the id is known (because we've already created it), we can pass it in. When we don't know the id (because we haven't created it yet),
 * we create a new one. This allows us to address both the Creation and Reconstitution events in the entity lifecycle
 *
 * The props for the class are stored in this.props.
 * The reason for that is because we want to leave the decision to the subclass on which properties getters and setters should be defined.
 *
 * We're using the equals(object?: Entity<T>) method to determine if an entity is referentially equivalent to another entity.
 * If referential equality doesn't determine that they're the same, we compare the id of this entity vs. the one we'recomparing it to.
 */
export default abstract class Entity<T extends EntityTimestampProps> {  
  protected readonly _id: UniqueEntityId;
  protected props: T;
  protected readonly createdAt: Date | null | undefined;
  protected readonly updatedAt: Date | null | undefined;
  protected readonly deletedAt: Date | null | undefined;

  constructor(props: T, id?: UniqueEntityId) {
    this._id = id ? id : new UniqueEntityId();
    this.props = props;
  }

  public equals(other?: Entity<T>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    if (!isEntity(other)) {
      return false;
    }

    return this._id.equals(other._id);
  }

  get createdOn(): Date | undefined | null {
    return this.props.createdAt;
  }

  get updatedOn(): Date | undefined | null {
    return this.props.updatedAt;
  }

  get deletedOn(): Date | undefined | null {
    return this.props.deletedAt;
  }  
}
