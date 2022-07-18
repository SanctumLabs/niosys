import 'module-alias/register'
import 'reflect-metadata';
import { Request, Response, NextFunction } from 'express';
import server from '@server';
import responsesMiddleware from '@middleware/responses';
import loggerMiddleware from '@middleware/logger';
import headerMiddleware from '@middleware/headers';
import corsMiddleware from '@middleware/cors';
import config from '@config';
import { urlEncoder, jsonParser } from '@middleware/body';
// import DatabaseClient from '@dbClient';
import logger from '@logger';

server.setConfig((app) => {
  // @ts-ignore
  app.use(headerMiddleware);
  // @ts-ignore
  app.use(jsonParser);
  // @ts-ignore
  app.use(urlEncoder);

  app.use(corsMiddleware);
  app.use(loggerMiddleware);
  app.use(responsesMiddleware);

  app.disable('x-powered-by');

  app.use('/health', (request: Request, response: Response) => {
    return response.json({ status: 'I am OK! :)' }).status(200);
  });
});

// db.connect()
//   .catch((e) => {
//     logger.error(`Failed DB connection ${e}`);
//     throw e 
//   })
//   .finally( async () => {
//     await db.disconnect()
//   });

server
  .build()
  .listen(config.env.port,
    () => { logger.info(`Application started on ${config.env.port}`) }
  )
  .on('listening', () => {});
