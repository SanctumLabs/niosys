// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import { Request, Response } from 'express';
import server from './server';
import config from '@envConfig';
import DatabaseClient from '@dbClient';
import CacheClient from '@cacheClient';
import DocDbClient from '@docDbClient';
import logger from '@logger';

const db = new DatabaseClient();
const cache = new CacheClient();
const docdb = new DocDbClient();

const {
  env: { port },
} = config;

server.setConfig((app) => {
  app.use('/health', (request: Request, response: Response) => {
    if (db.isConnected()) {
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
    db.connect().catch((e) => {
      logger.error(`Failed DB connection ${e}`);
      throw e;
    });

    cache.connect().catch((e) => {
      logger.error(`Failed Cache connection ${e}`);
      throw e;
    });

    docdb.connect().catch((e) => {
      logger.error(`Failed DocDb connection ${e}`);
      throw e;
    });
  });
