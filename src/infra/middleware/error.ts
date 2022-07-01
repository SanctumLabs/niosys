import { Request, Response, NextFunction } from 'express';
import logger from '@logger';
import config from '@config';

export default (req: Request, res: Response, next: NextFunction) => {
  res.locals.message = err.message;
  res.locals.error = config.env.environment === 'development' ? err : {};

  // add this line to include winston logging
  logger.error(
    `${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`,
  );

  // render the error page
  res.status(err.status || 500);
  res.json({ error: err.message });
};
