/* eslint-disable no-unused-vars */

/**
 * Queue worker implementation.
 * Implementations can use any underlying technology or client
 */
export default interface QueueWorker {
  /**
   * Consumes a message from a queue
   */
  consume(): Promise<unknown>;
}
