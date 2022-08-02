import config from '@config';
import amqplib from 'amqplib';
import WorkerImpl from '@workers/Worker';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import EmailSvc from '@core/domain/notifications/sendemail/EmailSvc';

const {
  queue: {
    queues: {
      email: { dlx, retryQueue, dltQueue },
    },
  },
} = config;

@injectable()
export default class EmailRetryWorker extends WorkerImpl {
  @inject(types.EmailSvc)
  private emailSvc!: EmailSvc;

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
    // await this.emailSvc.sendEmail(request);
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
