export default interface Repository<T> {
    exists(t: T): Promise<boolean>;
    delete(t: T): Promise<any>;
    getById(id: string | number): Promise<T>;
    save(t: T): Promise<any>;
    update(t: T): Promise<T>;
}
