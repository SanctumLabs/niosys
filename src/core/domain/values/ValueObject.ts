interface ValueObjectProps {
    [index: string]: any;
}

/**
 * @desc ValueObjects are objects that we determine their
 * equality through their structrual property.
 */
export default abstract class ValueObject<T extends ValueObjectProps> {
    public props: T;

    constructor(props: T) {
        let baseProps: any = {
            ...props,
        };

        this.props = baseProps;
    }

    public equals(other?: ValueObject<T>): boolean {
        if (other === null || other === undefined) {
            return false;
        }
        if (other.props === undefined) {
            return false;
        }
        return JSON.stringify(this.props) === JSON.stringify(other.props);
    }
}
