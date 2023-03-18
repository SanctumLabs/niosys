import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import WorkerImpl from '@workers/WorkerImpl';
import types from '@di/modules';
import PushNotificationSvc from '@notification/domain/sendpushnotification/PushNotificationSvc';

const {
  broker: {
    rabbitmq: {
      queues: {
        pn: { retryQueue, dlx, dltQueue },
      },
    },
  },
} = config;

@injectable()
export default class PnRetryWorker extends WorkerImpl {
  private pnSvc: PushNotificationSvc;

  constructor(@inject(types.FcmNotificationSvc) pnSvc: PushNotificationSvc) {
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
