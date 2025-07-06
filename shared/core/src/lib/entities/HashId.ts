import Sqids from 'sqids';
import UniqueEntityId from './UniqueEntityId';

type HashIdOptions = {
  // id is an optional id or reference to generate a hash ID for. If passed in, it will be used
  // if not, then a random unique id is used
  id?: string;
  // minLength is optional, but will default to 8
  minLength?: number;

  // alphabet used for the encoding, will default to ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789
  alphabet?: string;
};

/**
 * HashId is used to generate hashes that can be used as references or identifiers
 * Usage:
 *  const hashId = new HashId({id: [1], minLength: 8}).encode()
 */
export default class HashId {
  private readonly sqids: Sqids;
  private readonly id: string;
  private readonly sequence: number[];
  protected value: string;

  constructor(options: HashIdOptions) {
    this.id = options.id || new UniqueEntityId().toString();
    const minLength = options.minLength || 8;
    this.sequence = this.generateRandomSequenceFromString(this.id, minLength);
    this.sqids = new Sqids({
      minLength,
      alphabet: options.alphabet,
    });

    this.encode();
  }

  private encode(): string {
    const encoded = this.sqids.encode(this.sequence);
    this.value = encoded;
    return encoded;
  }

  decode(hashId: string): number[] {
    return this.sqids.decode(hashId);
  }

  toString(): string {
    return this.value;
  }

  equals(other?: HashId): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    if (!(other instanceof this.constructor)) {
      return false;
    }

    return other.toString() === this.value;
  }

  /**
   * Simple hash function to convert a string to a number
   * @param str - The string to hash
   * @returns A numeric hash value
   */
  private hashString(str: string): number {
    let hash = 0;

    // Use each character to build up the hash value
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    // Ensure we don't have a zero state (which would produce no randomness)
    return hash === 0 ? 1 : hash;
  }

  // Seedable random number generator (xmur3 and sfc32)
  private xmur3(str: string): () => number {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }

  private sfc32(a: number, b: number, c: number, d: number): () => number {
    return function () {
      a >>>= 0;
      b >>>= 0;
      c >>>= 0;
      d >>>= 0;
      let t = (a + b) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      d = (d + 1) | 0;
      t = (t + d) | 0;
      c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    };
  }

  private generateRandomSequenceFromString(
    inputString: string,
    length: number,
  ): number[] {
    // Seed the random number generator with the input string
    const seed = this.xmur3(inputString);
    const random = this.sfc32(seed(), seed(), seed(), seed());

    // Generate a sequence of random numbers and store them in a list
    const randomSequence: number[] = [];
    for (let i = 0; i < length; i++) {
      randomSequence.push(Math.floor(random() * 100));
    }

    return randomSequence;
  }
}
