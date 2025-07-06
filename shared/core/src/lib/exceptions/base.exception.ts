export default class BaseException<T extends string> extends Error {
  override name: T;
  override message: string;
  cause: Error | undefined;

  constructor({ name, message, cause }: { name: T; message: string; cause: Error | undefined }) {
    super();
    this.name = name;
    this.message = message;
    this.cause = cause;
  }
}
