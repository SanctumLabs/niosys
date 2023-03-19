import ValueObject from './ValueObject';

interface NameProps {
  value: string;
}

export default class Name extends ValueObject<NameProps> {
  // Can't use the `new` keyword from outside the scope of the class.
  private constructor(props: NameProps) {
    super(props);
  }

  get value(): string {
    return this.props.value;
  }

  public static create(name: string): Name {
    if (!name) {
      throw Error(`Name ${name} is invalid`);
    } else {
      return new Name({ value: name });
    }
  }
}
