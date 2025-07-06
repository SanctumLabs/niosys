export default interface UseCase<Command, Response> {
  /**
   * Execute the use case, potentially with a command.
   * @param {Command} [request] The command, if any.
   * @returns {Promise<Response>|Response} The response, either synchronously or asynchronously.
   */
  execute(request?: Command): Promise<Response> | Response;
}
