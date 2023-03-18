import logger from '@logger';
import { Request, Response, NextFunction } from 'express';

export default async (request: Request, response: Response, next: NextFunction) => {
  const start = Date.now();
  await next();
  const responseTime = Date.now() - start;
  logger.info(
    `Method: ${request.method}, StatusCode: ${response.statusCode}, URL: ${request.url}, - ResponseTime: ${responseTime} ms`,
  );
};
