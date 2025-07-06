/**
 * Queue service implementation.
 * Implementations can use any underlying technology or client
 */
export default interface QueueService {
  /**
   * Sends a message to a queue
   * @param message Message to send
   */
  push(message: unknown): Promise<unknown>;
}
