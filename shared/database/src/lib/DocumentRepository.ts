import { inject, injectable } from 'inversify';
import types from '@di/modules';
import MongoDbClient from 'libs/infra/src/lib/database/mongodb';
import { Collection, CreateIndexesOptions, DeleteOptions, IndexSpecification, DeleteResult, Document, Filter, FindCursor, FindOptions, InsertOneOptions, InsertOneResult, OptionalUnlessRequiredId, UpdateFilter, UpdateOptions, UpdateResult } from 'mongodb';

@injectable()
export default class DocumentRepository<Entity extends Document> {
  private collection!: Collection<Entity>;
  private mongoDbClient: MongoDbClient;

  constructor(@inject(types.MongoDbClient) mongoDbClient: MongoDbClient) {
    this.mongoDbClient = mongoDbClient;
  }

  setCollection(collectionName: string) {
    this.collection = this.mongoDbClient.repository<Entity>(collectionName);
  } 

  async createIndex(spec: IndexSpecification, options?: CreateIndexesOptions): Promise<string> {
    return await this.collection.createIndex(spec, options);
  }

  async save(entity: OptionalUnlessRequiredId<Entity>, options?: InsertOneOptions | undefined): Promise<InsertOneResult> {
    return await this.collection.insertOne(entity, options);
  }

  async find(filter: Filter<Entity>, options?: FindOptions<Entity> | undefined): Promise<FindCursor<Entity>> {
    return await this.collection.find<Entity>(filter, options);
  }

  async findOne(filter: Filter<Entity>, options?: FindOptions): Promise<Entity | null> {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    return await this.collection.findOne(filter, options);
  }

  async update(
    filter: Filter<Entity>,
    update: UpdateFilter<Entity> | Partial<Entity>,
    options?: UpdateOptions | undefined
  ): Promise<UpdateResult> {
    return await this.collection.updateOne(filter, update, options);
  }

  async delete(filter?: Filter<Entity> | undefined, options?: DeleteOptions | undefined): Promise<DeleteResult> {
    return await this.collection.deleteOne(filter, options);
  }
}
