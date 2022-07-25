import logger from '@logger';
import { DomainEvent } from './DomainEvent';
import DomainEvents from './DomainEvents';
import Entity from './Entity';
import UniqueEntityId from './UniqueEntityId';

export default abstract class AggregateRoot<T> extends Entity<T> {
  private _domainEvents: DomainEvent[] = [];

  get id(): UniqueEntityId {
    return this._id;
  }

  get domainEvents(): DomainEvent[] {
    return this._domainEvents;
  }

  protected addDomainEvent(domainEvent: DomainEvent): void {
    // add domain event to this aggregate's list of domain events
    this._domainEvents.push(domainEvent);

    // Add this aggregate instance to the domain event's list of aggregates who's
    // events it eventually needs to dispatch.
    DomainEvents.markAggregateForDispatch(this);

    // log the domain event
    this.logDomainEventAdded(domainEvent);
  }

  public clearDomainEvents(): void {
    this._domainEvents.splice(0, this._domainEvents.length);
  }

  private logDomainEventAdded(domainEvent: DomainEvent): void {
    const clazz = Reflect.getPrototypeOf(this);
    const domainEventClass = Reflect.getPrototypeOf(domainEvent);
    if (clazz && domainEventClass) {
      logger.info(
        `[Domain Event Created]:`,
        clazz.constructor.name,
        '===>',
        domainEventClass.constructor.name,
      );
    }
  }
}
