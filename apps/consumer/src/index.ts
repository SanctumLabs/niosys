// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import container from '@di/container';
import types from '@di/modules';
import Worker from '@core/adapters/Worker';

const emailWorker = container.get<Worker>(types.EmailWorker);
emailWorker.consume();

const emailDltWorker = container.get<Worker>(types.EmailDltWorker);
emailDltWorker.consume();

const emailRetryWorker = container.get<Worker>(types.EmailRetryWorker);
emailRetryWorker.consume();

const pnWorker = container.get<Worker>(types.PnWorker);
pnWorker.consume();

const pnDltWorker = container.get<Worker>(types.PnDltWorker);
pnDltWorker.consume();

const pnRetryWorker = container.get<Worker>(types.PnRetryWorker);
pnRetryWorker.consume();

const smsWorker = container.get<Worker>(types.SmsWorker);
smsWorker.consume();

const smsDltWorker = container.get<Worker>(types.SmsDltWorker);
smsDltWorker.consume();

const smsRetryWorker = container.get<Worker>(types.SmsRetryWorker);
smsRetryWorker.consume();
