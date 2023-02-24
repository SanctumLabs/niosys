/**
 * Producer service implementation.
 * Implementations can use any underlying technology or client
 */
export default interface ProducerSvc {
  /**
   * Publishes a message to a broker topic or queue
   * @param e Message to send
   */
  publish(e: unknown): Promise<unknown>;
}
