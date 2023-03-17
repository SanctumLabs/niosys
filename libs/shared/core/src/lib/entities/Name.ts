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
    if (!name || name.length <= 2 || name.length > 100) {
      throw Error('Name must be greater than 2 chars and less than 100.');
    } else {
      return new Name({ value: name });
    }
  }
}
