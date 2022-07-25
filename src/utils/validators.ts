import Joi from '@hapi/joi';
import { Request, Response, NextFunction } from 'express';
import logger from '@logger';

export default (schema: Joi.ObjectSchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { error } = schema.validate(req.body);

      if (!error) return next();

      const { details } = error;
      const message = details.map((i) => i.message.replace(/['"]+/g, '')).join(',');
      logger.error(`ValidationError: ${message}`);

      throw new Error(message);
    } catch (error) {
      logger.error(`ValidationError: ${error}`);
      next(error);
    }
  };
