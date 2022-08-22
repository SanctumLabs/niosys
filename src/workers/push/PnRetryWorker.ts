import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import WorkerImpl from '@workers/WorkerImpl';
import types from '@di/modules';
import PnSvc from '@core/domain/notifications/sendpushnotification/PushNotificationSvc';

const {
  queue: {
    queues: {
      pn: { retryQueue, dlx, dltQueue },
    },
  },
} = config;

@injectable()
export default class PnRetryWorker extends WorkerImpl {
  private pnSvc: PnSvc;

  constructor(@inject(types.PnSvc) pnSvc: PnSvc) {
    super(retryQueue, dlx, dltQueue);
    this.pnSvc = pnSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    await this.pnSvc.pushNotification(request);
  }
}
