export default interface Repository<T> {
  exists(e: T): Promise<boolean>;
  delete(e: T): Promise<unknown>;
  findById(e: string): Promise<T | null>;
  save(e: T): Promise<unknown>;
  update(e: T): Promise<T>;
}
