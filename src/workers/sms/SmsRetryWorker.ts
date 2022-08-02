import config from '@config';
import WorkerImpl from '@workers/Worker';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import SmsSvc from '@core/domain/notifications/sendsms/SmsSvc';

const {
  queue: {
    queues: {
      sms: { retryQueue, dlx, dltQueue },
    },
  },
} = config;

@injectable()
export default class SmsRetryWorker extends WorkerImpl {
  @inject(types.SmsSvc)
  private smsSvc!: SmsSvc;

  constructor() {
    super(retryQueue, dlx, dltQueue);
  }

  consume(): Promise<unknown> {
    return super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    // await this.smsSvc.sendSms(request);
  }
}

// export default (async () => {
//   const connection = await amqplib.connect({
//     hostname: host,
//     username: user,
//     password,
//   });

//   const channel = await connection.createChannel();

//   channel.assertQueue(retryQueue, {
//     durable: true,
//     deadLetterExchange: dlx,
//   });

//   // prefetch only 1 message. This will tell the broker to only send 1 message to this worker
//   channel.prefetch(1);

//   channel.consume(
//     retryQueue,
//     (message: amqplib.ConsumeMessage | null) => {
//       if (message) {
//         try {
//           console.log(`[SmsWorker]: Received message content: ${JSON.stringify(message.content)}`);
//           console.log(`[SmsWorker]: Received message fields: ${JSON.stringify(message.fields)}`);
//           console.log(
//             `[SmsWorker]: Received message properties: ${JSON.stringify(message.properties)}`,
//           );

//           channel.ack(message);
//         } catch (error) {
//           const { timestamp, correlationId, messageId, contentType } = message.properties;

//           // send to dlt queue
//           channel.assertQueue(dltQueue, {
//             durable: true,
//             deadLetterExchange: dlx,
//           });

//           channel.sendToQueue(dltQueue, message.content, {
//             persistent: true,
//             contentType,
//             timestamp,
//             correlationId,
//             messageId,
//           });
//         }
//       }
//     },
//     {
//       noAck: false,
//     },
//   );
// })();
