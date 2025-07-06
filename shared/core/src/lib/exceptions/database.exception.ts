export default class DatabaseException extends Error {
  override message: string;
  cause?: Error | undefined;
  errorCode: string | undefined;

  constructor({
                message,
                cause,
                errorCode,
              }: {
    message: string;
    cause: Error | undefined;
    errorCode: string;
  }) {
    super();
    this.message = message;
    this.cause = cause;
    this.errorCode = errorCode;
  }
}
