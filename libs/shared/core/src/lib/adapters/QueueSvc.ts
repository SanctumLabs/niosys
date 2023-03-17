/**
 * Queue service implementation.
 * Implementations can use any underlying technology or client
 */
export default interface QueueSvc {
  /**
   * Sends a message to a queue
   * @param message Message to send
   */
  send(e: unknown): Promise<unknown>;
}
