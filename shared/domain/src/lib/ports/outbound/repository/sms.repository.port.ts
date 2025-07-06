import {
  WriteRepository,
  ReadRepository,
  RepositoryPageRequestOptions,
} from '@core';
import { Sms } from '@domain';

export abstract class SmsWriteRepositoryPort implements WriteRepository<Sms> {
  abstract create(entity: Sms): Promise<void | Sms>;

  abstract update(id: string | number, entity: Partial<Sms>): Promise<Sms>;

  abstract delete(id: string | number): Promise<unknown>;
}

export abstract class SmsReadRepositoryPort implements ReadRepository<Sms> {
  abstract exists(id: string | number): Promise<boolean>

  abstract findById(id: string | number): Promise<Sms | null>

  abstract findAll(options?: RepositoryPageRequestOptions): Promise<Sms[]>

  abstract getById(sms: Sms): Promise<Sms | null>;
}
