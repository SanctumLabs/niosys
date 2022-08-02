/* eslint-disable no-unused-vars */

/**
 * Worker
 * Implementations can use any underlying technology or client
 */
export default interface Worker {
  /**
   * Consumes a message from a queue
   * @param message Message to consume
   */
  consume(): Promise<unknown>;
}
