import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import WorkerImpl from '@workers/WorkerImpl';
import types from '@di/modules';
import AndroidPnSvc from '@core/domain/notifications/sendandroidpn/AndroidPnSvc';
import QueueClient from '@infra/queue';

const {
  queue: {
    queues: {
      androidPn: { retryQueue, dlx, dltQueue },
    },
  },
} = config;

@injectable()
export default class AndroidPnRetryWorker extends WorkerImpl {
  private androidPnSvc: AndroidPnSvc;

  constructor(
    @inject(types.AndroidPnSvc) androidPnSvc: AndroidPnSvc,
    @inject(types.QueueClient) queueClient: QueueClient,
  ) {
    super(queueClient, retryQueue, dlx, dltQueue);
    this.androidPnSvc = androidPnSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    await this.androidPnSvc.pushNotification(request);
  }
}
