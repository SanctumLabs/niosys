import config from '@config';
import amqplib from 'amqplib';
import types from '@di/modules';
import { inject, injectable } from 'inversify';
import WorkerImpl from '@workers/Worker';

const {
  queue: {
    queues: {
      sms: { dlx, dltQueue },
    },
  },
} = config;

@injectable()
export default class SmsDltWorker extends WorkerImpl {
  // @inject(types.EmailSvc)
  // private emailSvc!: EmailSvc;

  constructor() {
    super(dltQueue, dlx);
  }

  consume(): Promise<unknown> {
    return super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties, fields } = message;
    const data = content.toString();
    // const request = {};
    // await this.emailSvc.sendEmail(request);
    // process dead letter
  }
}

// export default (async () => {
//   const connection = await amqplib.connect({
//     hostname: host,
//     username: user,
//     password,
//   });

//   const channel = await connection.createChannel();

//   channel.assertQueue(dltQueue, {
//     durable: true,
//     deadLetterExchange: dlx,
//   });

//   // prefetch only 1 message. This will tell the broker to only send 1 message to this worker
//   channel.prefetch(1);

//   channel.consume(
//     dltQueue,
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
