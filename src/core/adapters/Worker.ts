/**
 * Worker
 * Implementations can use any underlying technology or client
 */
export default interface Worker {
  /**
   * Consumes a message from a queue
   */
  consume(): unknown;
}
