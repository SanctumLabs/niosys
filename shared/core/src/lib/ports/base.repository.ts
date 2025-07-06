export type SortOrder = 'asc' | 'desc';

export type sortOrderNulls = 'last' | 'first';

export type SortOrderNulls = { sort: SortOrder; nulls: sortOrderNulls };

/**
 * What field to order by and in what sort order
 */
type OrderBy = {
  [key: string]: SortOrder | SortOrderNulls;
};

export type RepositoryPageRequestOptions = {
  limit?: number;
  offset?: number;
  includeDeleted?: boolean;
  orderBy?: OrderBy | OrderBy[];
};

/**
 * Write Repository interface that handles writing data to the database. This defines the common repository methods for
 * repositories that interact with a database or datastore
 * @param T - The entity type that the repository will interact with. This type is NOT the database model but the domain model.
 * This abstracts away the database models from the domain layer makes it easier to swap out the database layer without affecting the domain layer.
 */
export interface WriteRepository<T> {
  create(entity: T): Promise<T | void>;
  update(id: string | number, entity: Partial<T>): Promise<T>;
  delete(id: string | number): Promise<unknown>;
}

/**
 * Read Repository interface that handles reading data from the database. This defines the common repository methods for
 * repositories that interact with a database or datastore
 * @param T - The entity type that the repository will interact with. This type is NOT the database model but the domain model.
 * This abstracts away the database models from the domain layer makes it easier to swap out the database layer without affecting the domain layer.
 */
export interface ReadRepository<T> {
  exists(id: string | number): Promise<boolean>;
  findById(id: string | number): Promise<T | null>;
  findAll(options?: RepositoryPageRequestOptions): Promise<T[]>;
}
