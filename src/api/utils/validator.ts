import Joi from '@hapi/joi';
import logger from '@logger';

export const schemaValidator = (schema: Joi.ObjectSchema, data: any) => {
    const { error } = schema.validate(data);
    if (!error) return;
    const { details } = error;
    const message = details.map((i) => i.message.replace(/['"]+/g, '')).join(',');
    logger.error(`ValidationError: ${message}`);
  
    throw new Error(message);
};
  