import hash from 'object-hash';

/**
 * Hash function hashes objects returning unique values for objects
 */
export default function hashFn<T>(obj: T): string {
  return hash(obj);
}
