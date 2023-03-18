import hash from 'object-hash';

/**
 * Hash function hashes objects returning unique values for objects
 */
export default function hashFn<T>(obj: T): string {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return hash(obj);
}
