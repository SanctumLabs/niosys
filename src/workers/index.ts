// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import container from '@di/container';
import types from '@di/modules';
import Worker from '@core/adapters/Worker';
import CacheClient from '@cacheClient';
import logger from '@infra/logger';

const cacheClient = container.get<CacheClient>(types.CacheClient);
cacheClient.connect().catch((e) => {
  logger.error(`Failed to connect to Cache`);
  throw e;
});

const emailWorker = container.get<Worker>(types.EmailWorker);
emailWorker.consume();

const emailDltWorker = container.get<Worker>(types.EmailDltWorker);
emailDltWorker.consume();

const emailRetryWorker = container.get<Worker>(types.EmailRetryWorker);
emailRetryWorker.consume();

const androidPnWorker = container.get<Worker>(types.AndroidWorker);
androidPnWorker.consume();

const androidPnDltWorker = container.get<Worker>(types.AndroidDltWorker);
androidPnDltWorker.consume();

const androidPnRetryWorker = container.get<Worker>(types.AndroidRetryWorker);
androidPnRetryWorker.consume();

const iosPnWorker = container.get<Worker>(types.IOSWorker);
iosPnWorker.consume();

const iosPnDltWorker = container.get<Worker>(types.IOSDltWorker);
iosPnDltWorker.consume();

const iosPnRetryWorker = container.get<Worker>(types.IOSRetryWorker);
iosPnRetryWorker.consume();

const smsWorker = container.get<Worker>(types.SmsWorker);
smsWorker.consume();

const smsDltWorker = container.get<Worker>(types.SmsDltWorker);
smsDltWorker.consume();

const smsRetryWorker = container.get<Worker>(types.SmsRetryWorker);
smsRetryWorker.consume();
