/**
 * Producer service implementation.
 * Implementations can use any underlying technology or client
 */
export default interface ProducerService {
  /**
   * Publishes a message to a broker topic or queue
   * @param message Message to send
   */
  publish(message: unknown): Promise<unknown>;
}
