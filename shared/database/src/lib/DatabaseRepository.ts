import { inject, injectable } from 'inversify';
import {
  DeleteResult,
  FindOneOptions,
  FindOptionsWhere,
  ObjectID,
  Repository,
  UpdateResult,
  ObjectLiteral,
  EntityTarget,
  FindManyOptions,
  SelectQueryBuilder,
  QueryRunner,
} from 'typeorm';
import types from '@di/modules';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import PostgresDbClient from '@postgresDbClient';

@injectable()
export default class DatabaseRepository<Entity extends ObjectLiteral> {
  private repo!: Repository<Entity>;
  private dbClient: PostgresDbClient;
 
  constructor(@inject(types.PostgresDbClient) dbClient: PostgresDbClient) {
    this.dbClient = dbClient;
  }

  setDbRepo(target: EntityTarget<Entity>): Repository<Entity> {
    this.repo = this.dbClient.repository(target);
    return this.repo;
  }

  async save(entity: Entity): Promise<Entity> {
    return await this.repo.save(entity);
  }

  async find(options: FindManyOptions<Entity>): Promise<Entity[]> {
    return await this.repo.find(options);
  }

  async findOne(options: FindOneOptions<Entity>): Promise<Entity | null> {
    return await this.repo.findOne(options);
  }

  async findOneBy(options: FindOptionsWhere<Entity>): Promise<Entity | null> {
    return await this.repo.findOneBy(options);
  }

  async findBy(options: FindOptionsWhere<Entity>): Promise<Entity[]> {
    return await this.repo.findBy(options);
  }

  async update(
    criteria:
      | string
      | number
      | FindOptionsWhere<Entity>
      | Date
      | ObjectID
      | string[]
      | number[]
      | Date[]
      | ObjectID[],
    partialEntity: QueryDeepPartialEntity<Entity>,
  ): Promise<UpdateResult> {
    return await this.repo.update(criteria, partialEntity);
  }

  async delete(
    criteria:
      | string
      | number
      | FindOptionsWhere<Entity>
      | Date
      | ObjectID
      | string[]
      | number[]
      | Date[]
      | ObjectID[],
  ): Promise<DeleteResult> {
    return await this.repo.delete(criteria);
  }

  queryBuilder(
    alias?: string | undefined,
    queryRunner?: QueryRunner | undefined,
  ): SelectQueryBuilder<Entity> {
    return this.repo.createQueryBuilder(alias, queryRunner);
  }
}
