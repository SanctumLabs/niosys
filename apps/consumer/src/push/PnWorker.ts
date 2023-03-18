import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import WorkerImpl from '@workers/WorkerImpl';
import PushNotificationSvc from '@notification/domain/sendpushnotification/PushNotificationSvc';

const {
  broker: {
    rabbitmq: {
      queues: {
        pn: { name, dlx, retryQueue },
      },
    },
  },
} = config;

@injectable()
export default class PnWorker extends WorkerImpl {
  private pnSvc: PushNotificationSvc;

  constructor(@inject(types.FcmNotificationSvc) pnSvc: PushNotificationSvc) {
    super(name, dlx, retryQueue);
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
