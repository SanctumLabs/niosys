import 'reflect-metadata';
import { Request, Response, NextFunction } from 'express';
import loggerMiddleware from '@middleware/logger';
import responsesMiddleware from '@middleware/responses';
import notFoundMiddleware from '@middleware/notfound';
import errorMiddleware from '@middleware/error';
import headerMiddleware from '@middleware/headers';
import corsMiddleware from '@middleware/cors';
import config from '@config';
import { urlEncoder, jsonParser } from '@middleware/body';
import server from '@server';
// import DatabaseClient from '@dbClient';
import logger from '@logger';
import routes from 'api/routes';

server.setConfig((app) => {
  app.use(headerMiddleware);
  app.use(jsonParser);
  app.use(urlEncoder);
  app.use(corsMiddleware);
  app.use(loggerMiddleware);
  app.use(responsesMiddleware);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  app.disable('x-powered-by');

  app.use('/health', (request: Request, response: Response) => {
    return response.json({ status: 'I am OK! :)' }).status(200);
  });
  
  app.use('/api/notification-service/', routes);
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
  .listen(config.env.port)
  .on('listening', () => {
    logger.info(`Application started on ${config.env.port}`)
  });
