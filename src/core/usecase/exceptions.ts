export default abstract class UseCaseException extends Error {
  constructor(public message: string = 'error') {
    super(message);
  }
}
