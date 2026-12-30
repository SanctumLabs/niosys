// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import { Request, Response } from 'express';
import server from './server';
import config from '@envConfig';
import container from '@di/container';
import types from '@di/modules';
import PostgresDatabaseClient from '@postgresDbClient';
import RedisClient from '@redisClient';
import MongoDbClient from '@mongoDbClient';
import logger from '@logger';
import KafkaProducerClient from '@kafkaProducerClient';

// Resolve the clients from the container so that the instances connected here are the ones
// injected into repositories and producers.
const postgresDb = container.get<PostgresDatabaseClient>(types.PostgresDbClient);
const redisClient = container.get<RedisClient>(types.RedisClient);
const mongodb = container.get<MongoDbClient>(types.MongoDbClient);
const kafkaProducerClient = container.get<KafkaProducerClient>(types.KafkaProducerClient);

const {
  env: { port },
} = config;

server.setConfig((app) => {
  app.use('/health', (request: Request, response: Response) => {
    if (postgresDb.isConnected()) {
      return response.status(200).json({ status: 'I am OK! :)' });
    }
    return response.status(500).json({ status: 'I am not OK! :(' });
  });
});

server
  .build()
  .listen(port, () => {
    logger.info(`Application started on ${port}`);
  })
  .on('listening', () => {
    postgresDb.connect().catch((e) => {
      logger.error(`Failed DB connection ${e}`);
      throw e;
    });

    redisClient.connect().catch((e) => {
      logger.error(`Failed Cache connection ${e}`);
      throw e;
    });

    mongodb.connect().catch((e) => {
      logger.error(`Failed DocDb connection ${e}`);
      throw e;
    });

    kafkaProducerClient.connect();
  });
