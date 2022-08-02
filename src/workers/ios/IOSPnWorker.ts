import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import WorkerImpl from '@workers/Worker';
import IOSPnSvc from '@core/domain/notifications/sendiospn/IosPnSvc';

const {
  queue: {
    queues: {
      iosPn: { name, dlx, retryQueue },
    },
  },
} = config;

@injectable()
export default class IOSPnWorker extends WorkerImpl {
  @inject(types.IOSPnSvc)
  private iosPnSvc!: IOSPnSvc;

  constructor() {
    super(name, dlx, retryQueue);
  }

  consume(): Promise<unknown> {
    return super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    await this.iosPnSvc.pushNotification(request);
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
//     console.log(`[IOSPnWorker]: Received message: ${message}`);
//   });
// })();
