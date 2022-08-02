import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import WorkerImpl from '@workers/Worker';
import AndroidPnSvc from '@core/domain/notifications/sendandroidpn/AndroidPnSvc';

const {
  queue: {
    queues: {
      androidPn: { name, dlx, retryQueue },
    },
  },
} = config;

@injectable()
export default class AndroidPnWorker extends WorkerImpl {
  @inject(types.AndroidPnSvc)
  private androidPnSvc!: AndroidPnSvc;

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
    await this.androidPnSvc.pushNotification(request);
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
//     console.log(`[AndroidPnWorker]: Received message: ${message}`);
//   });
// })();
