import {
  WriteRepository,
  ReadRepository,
  RepositoryPageRequestOptions,
} from '@core';
import { Email } from '@domain';

export abstract class EmailWriteRepositoryPort implements WriteRepository<Email> {
  abstract create(entity: Email): Promise<void | Email>;

  abstract update(
    id: string | number,
    entity: Partial<Email>
  ): Promise<Email>;

  abstract delete(id: string | number): Promise<unknown>;
}

export abstract class EmailReadRepositoryPort implements ReadRepository<Email> {
  abstract exists(id: string | number): Promise<boolean>

  abstract findById(
    id: string | number,
    attributes?: string
  ): Promise<Email | null>

  abstract findAll(options?: RepositoryPageRequestOptions): Promise<Email[]>

  abstract getById(email: Email): Promise<Email | null>;
}
