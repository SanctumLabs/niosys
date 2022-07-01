import AggregateRoot from "./AggregateRoot";
import { DomainEvent } from "./DomainEvent";
import UniqueEntityId from "./UniqueEntityId";

export default class DomainEvents {
    private static handlersMap: Record<string, ((event: DomainEvent) => void)[]> = {};
    private static markedAggregates: AggregateRoot<any>[] = [];
  
    /**
     * @method markAggregateForDispatch
     * @static
     * @desc Called by aggregate root objects that have created domain
     * events to eventually be dispatched when the infrastructure commits
     * the unit of work. 
     */
  
    public static markAggregateForDispatch (aggregate: AggregateRoot<any>): void {
      const aggregateFound = !!this.findMarkedAggregateByID(aggregate.id);
  
      if (!aggregateFound) {
        this.markedAggregates.push(aggregate);
      }
    }
  
    private static dispatchAggregateEvents (aggregate: AggregateRoot<any>): void {
      aggregate.domainEvents.forEach((event: DomainEvent) => this.dispatch(event));
    }
  
    private static removeAggregateFromMarkedDispatchList (aggregate: AggregateRoot<any>): void {
      const index = this.markedAggregates.findIndex((a) => a.equals(aggregate));
      this.markedAggregates.splice(index, 1);
    }
  
    private static findMarkedAggregateByID (id: UniqueEntityId): AggregateRoot<any> {
      let found: AggregateRoot<any> = null;
      for (let aggregate of this.markedAggregates) {
        if (aggregate.id.equals(id)) {
          found = aggregate;
        }
      }
  
      return found;
    }
  
    public static dispatchEventsForAggregate (id: UniqueEntityId): void {
      const aggregate = this.findMarkedAggregateByID(id);
  
      if (aggregate) {
        this.dispatchAggregateEvents(aggregate);
        aggregate.clearDomainEvents();
        this.removeAggregateFromMarkedDispatchList(aggregate);
      }
    }
  
    public static register(callback: (event: DomainEvent) => void, eventClassName: string): void {
      if (!this.handlersMap.hasOwnProperty(eventClassName)) {
        this.handlersMap[eventClassName] = [];
      }
      this.handlersMap[eventClassName].push(callback);
    }
  
    public static clearHandlers(): void {
      this.handlersMap = {};
    }
  
    public static clearMarkedAggregates(): void {
      this.markedAggregates = [];
    }
  
    private static dispatch (event: DomainEvent): void {
      const eventClassName: string = event.constructor.name;
  
      if (this.handlersMap.hasOwnProperty(eventClassName)) {
        const handlers: any[] = this.handlersMap[eventClassName];
        for (let handler of handlers) {
          handler(event);
        }
      }
    }
  }
  