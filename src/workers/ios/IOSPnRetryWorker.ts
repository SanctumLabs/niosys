import config from '@config';
import amqplib from 'amqplib';
import WorkerImpl from '@workers/WorkerImpl';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import IOSPnSvc from '@core/domain/notifications/sendiospn/IosPnSvc';

const {
  queue: {
    queues: {
      iosPn: { retryQueue, dlx, dltQueue },
    },
  },
} = config;

@injectable()
export default class IOSPnRetryWorker extends WorkerImpl {
  private iosPnSvc: IOSPnSvc;

  constructor(@inject(types.IOSPnSvc) iosPnSvc: IOSPnSvc) {
    super(retryQueue, dlx, dltQueue);
    this.iosPnSvc = iosPnSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    await this.iosPnSvc.pushNotification(request);
  }
}
