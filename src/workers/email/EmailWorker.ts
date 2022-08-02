import config from '@config';
import EmailSvc from '@core/domain/notifications/sendemail/EmailSvc';
import types from '@di/modules';
import WorkerImpl from '@workers/Worker';
import amqplib from 'amqplib';
import { lazyInject } from '@di/config';
// import { inject, injectable } from 'inversify';

const {
  queue: {
    queues: {
      email: { name, dlx, retryQueue },
    },
  },
} = config;

export default class EmailWorker extends WorkerImpl {
  @lazyInject(types.QueueClient)
  private emailSvc!: EmailSvc;

  constructor() {
    super(name, dlx, retryQueue);
  }

  consume(): Promise<unknown> {
    return super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties, fields } = message;
    const data = content.toString();
    const request = {};
    // await this.emailSvc.sendEmail(request);
  }
}

// export default (async () => {
//   Worker({
//     workerName: 'EmailWorker',
//     queue: name,
//     retryQueue,
//     dlx,
//     task(e) {

//     },
//   });

//   this.quchannel.consume(
//     name,
//     (message: amqplib.ConsumeMessage | null) => {
//       if (message) {
//         try {
//           console.log(`[EmailWorker]: Received message: ${message}`);
//           // send email
//           channel.ack(message);
//         } catch (error) {
//           const { timestamp, correlationId, messageId, contentType } = message.properties;

//           // send to retry queue
//           channel.assertQueue(retryQueue, {
//             durable: true,
//             deadLetterExchange: dlx,
//           });

//           channel.sendToQueue(retryQueue, message.content, {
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
