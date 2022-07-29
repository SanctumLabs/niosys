/* eslint-disable no-unused-vars */
/**
 * Mapper class to map data from one object to another.
 * and from one domain to another.
 * The generic T can be of any type & that has been left to the call site
 */
export default interface Mapper<T, E> {
  map(entity: T): E;
}
