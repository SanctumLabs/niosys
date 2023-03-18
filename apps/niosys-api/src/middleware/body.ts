import * as bodyParser from 'body-parser';

export const jsonParser = bodyParser.json({ limit: '10mb' });

export const urlEncoder = bodyParser.urlencoded({
  limit: '10mb',
  extended: true,
  parameterLimit: 50000,
});
