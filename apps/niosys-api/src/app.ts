// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import { Request, Response } from 'express';
import server from './server';
import config from '@envConfig';
import PostgresDatabaseClient from '@postgresDbClient';
import RedisClient from '@redisClient';
import MongoDbClient from '@mongoDbClient';
import logger from '@logger';
import KafkaProducerClient from '@kafkaProducerClient';

const postgresDb = new PostgresDatabaseClient();
const redisClient = new RedisClient();
const mongodb = new MongoDbClient();
const kafkaProducerClient = new KafkaProducerClient();

const {
  env: { port },
} = config;

server.setConfig((app) => {
  app.use('/health', (request: Request, response: Response) => {
    if (postgresDb.isConnected()) {
      return response.json({ status: 'I am OK! :)' }).status(200);
    }
    return response.json({ status: 'I am not OK! :(' }).status(500);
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
