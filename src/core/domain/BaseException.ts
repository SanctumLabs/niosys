export default class BaseException<T extends string> extends Error {
  name: T;
  message: string;
  cause: Error | undefined | unknown;

  constructor({
    name,
    message,
    cause,
  }: {
    name: T;
    message: string;
    cause: Error | undefined | unknown;
  }) {
    super();
    this.name = name;
    this.message = message;
    this.cause = cause;
  }
}
