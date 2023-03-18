import express from 'express';
import { InversifyExpressServer } from 'inversify-express-utils';
import container from '@di/container';
import config from '@envConfig';

import responsesMiddleware from '../middleware/responses';
import loggerMiddleware from '../middleware/logger';
import headerMiddleware from '../middleware/headers';
import corsMiddleware from '../middleware/cors';
import { urlEncoder, jsonParser } from '../middleware/body';
import { configureSentry } from '../middleware/monitoring';

const { app: { basePath } } = config;

const app = express();
configureSentry(app);

app.use(headerMiddleware);
app.use(jsonParser);
app.use(urlEncoder);
app.use(corsMiddleware);
app.use(loggerMiddleware);
app.use(responsesMiddleware);

app.disable('x-powered-by');

const router = express.Router({
    caseSensitive: false,
    mergeParams: false,
    strict: false
});

export default new InversifyExpressServer(container, router, { rootPath: basePath }, app);
