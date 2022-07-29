/* eslint-disable no-unused-vars */

export default interface Repository<T> {
  exists(t: T): Promise<boolean>;
  delete(t: T): Promise<unknown>;
  findById(id: string): Promise<T | null>;
  save(t: T): Promise<unknown>;
  update(t: T): Promise<T>;
}
