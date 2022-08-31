export default abstract class UseCaseException extends Error {
  constructor(message: string) {
    super(message);
  }
}
