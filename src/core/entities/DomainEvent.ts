import UniqueEntityId from "./UniqueEntityId";

/**
 * Represents an event that occurred in the domain.
 * @param {Date} dateTimeOccurred The date and time the event occurred.
 * @param {UniqueEntityId} aggregateId The unique id of the domain event
 */
export interface DomainEvent {
    dateTimeOccurred: Date;
    aggregateId(): UniqueEntityId;
}
