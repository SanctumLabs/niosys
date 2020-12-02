// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import logger from '@logger';
import { port } from '@config';
import app from './app';

// initialize SDK
import '@sdk';

app
  .listen(port, () => {
    logger.info(`server running on port : ${port}`);
  })
  .on('error', (e) => logger.error(e));
