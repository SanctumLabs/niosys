interface UseCaseErr {
  message: string;
  name: string;
}

export default abstract class UseCaseError implements UseCaseErr {
  public readonly message: string;
  public readonly name: string;

  constructor(name: string, message: string) {
    this.message = message;
    this.name = name;
  }
}
