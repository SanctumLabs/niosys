// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import { AndroidPnWorker, AndroidPnDltWorker, AndroidPnRetryWorker } from './android';
import { EmailWorker, EmailDltWorker, EmailRetryWorker } from './email';
import { IOSPnWorker, IOSPnDltWorker, IOSPnRetryWorker } from './ios';
import { SmsWorker, SmsDltWorker, SmsRetryWorker } from './sms';

const emailWorker = new EmailWorker();
emailWorker.consume();

const emailDltWorker = new EmailDltWorker();
emailDltWorker.consume();

const emailRetryWorker = new EmailRetryWorker();
emailRetryWorker.consume();

const androidPnWorker = new AndroidPnWorker();
androidPnWorker.consume();

const androidPnDltWorker = new AndroidPnDltWorker();
androidPnDltWorker.consume();

const androidPnRetryWorker = new AndroidPnRetryWorker();
androidPnRetryWorker.consume();

const iosPnWorker = new IOSPnWorker();
iosPnWorker.consume();

const iosPnDltWorker = new IOSPnDltWorker();
iosPnDltWorker.consume();

const iosPnRetryWorker = new IOSPnRetryWorker();
iosPnRetryWorker.consume();

const smsWorker = new SmsWorker();
smsWorker.consume();

const smsDltWorker = new SmsDltWorker();
smsDltWorker.consume();

const smsRetryWorker = new SmsRetryWorker();
smsRetryWorker.consume();

// export {
//   AndroidPnWorker,
//   AndroidPnDltWorker,
//   AndroidPnRetryWorker,
//   EmailWorker,
//   EmailDltWorker,
//   EmailRetryWorker,
//   IOSPnWorker,
//   IOSPnDltWorker,
//   IOSPnRetryWorker,
//   SmsWorker,
//   SmsDltWorker,
//   SmsRetryWorker,
// };
