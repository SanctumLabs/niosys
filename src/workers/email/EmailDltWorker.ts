import config from '../../config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import WorkerImpl from '@workers/Worker';
import types from '@di/modules';

const {
  queue: {
    queues: {
      email: { dltQueue, dlx },
    },
  },
} = config;

@injectable()
export default class EmailDltWorker extends WorkerImpl {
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

//   channel.assertQueue(name, {
//     durable: true,
//     deadLetterExchange: dlx,
//   });

//   channel.consume(name, (message: unknown) => {
//     console.log(`[EmailWorker]: Received message: ${message}`);
//   });
// })();
