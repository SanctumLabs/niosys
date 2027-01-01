import logger from '@logger';
import { EmailSvc, PushNotificationSvc, SmsSvc } from '@core';
import { EmailMessage, PushMessage, SmsMessage } from '@services';

/** The parts of a Kafka message the consumer reads */
export type ConsumedMessage = { topic: string; value: Buffer | null; key?: Buffer | string | null };

/** Publishes a message that could not be handled to a dead-letter topic; resolves once the broker has it */
// eslint-disable-next-line no-unused-vars -- parameter names in a function type
export type DeadLetterPublisher = (topic: string, message: ConsumedMessage) => Promise<void>;

export type Topic = { name: string; deadLetterTopic: string };

export type NotificationConsumerDeps = {
  topics: { email: Topic; sms: Topic; androidPush: Topic; iosPush: Topic };
  emailSvc: EmailSvc;
  smsSvc: SmsSvc;
  androidPushSvc: PushNotificationSvc;
  iosPushSvc: PushNotificationSvc;
  deadLetter: DeadLetterPublisher;
};

type Route = {
  deadLetterTopic: string;
  /** Dotted paths that must hold a non-empty string, or the message is dead-lettered undelivered */
  required: string[];
  // eslint-disable-next-line no-unused-vars -- parameter names in a function type
  deliver: (payload: never) => Promise<void>;
};

const missingField = (payload: object, paths: string[]): string | undefined =>
  paths.find((path) => {
    const value = path
      .split('.')
      .reduce<unknown>(
        (node, key) => (node as Record<string, unknown> | undefined)?.[key],
        payload,
      );
    return typeof value !== 'string' || value.length === 0;
  });

/**
 * Routes each message from the notification topics to its channel's delivery service. A message that
 * cannot be parsed or delivered is published to the topic's dead-letter topic, and handle() resolves once that
 * write is acknowledged, so the caller can commit the offset. If the dead-letter write fails, handle() rejects
 * and the offset must not be committed.
 */
export default class NotificationConsumer {
  private readonly routes: Record<string, Route>;
  private readonly deadLetter: DeadLetterPublisher;

  constructor({
    topics,
    emailSvc,
    smsSvc,
    androidPushSvc,
    iosPushSvc,
    deadLetter,
  }: NotificationConsumerDeps) {
    this.deadLetter = deadLetter;
    this.routes = {
      [topics.email.name]: {
        deadLetterTopic: topics.email.deadLetterTopic,
        required: ['to.email', 'subject', 'message'],
        deliver: ({ from, to, subject, message, attachments }: EmailMessage) =>
          emailSvc.sendEmail({
            from,
            email: to.email,
            name: to.name,
            subject,
            message,
            attachments,
          }),
      },
      [topics.sms.name]: {
        deadLetterTopic: topics.sms.deadLetterTopic,
        required: ['recipient', 'message'],
        deliver: ({ sender, recipient, message }: SmsMessage) =>
          smsSvc.sendSms({ sender, recipient, message }),
      },
      [topics.androidPush.name]: {
        deadLetterTopic: topics.androidPush.deadLetterTopic,
        required: ['token', 'title', 'message'],
        deliver: ({ token, title, message }: PushMessage) =>
          androidPushSvc.pushNotification({ token, title, message }),
      },
      [topics.iosPush.name]: {
        deadLetterTopic: topics.iosPush.deadLetterTopic,
        required: ['token', 'title', 'message'],
        deliver: ({ token, title, message }: PushMessage) =>
          iosPushSvc.pushNotification({ token, title, message }),
      },
    };
  }

  get topicNames(): string[] {
    return Object.keys(this.routes);
  }

  async handle(message: ConsumedMessage): Promise<void> {
    const route = this.routes[message.topic];
    if (!route) {
      logger.warn(`Ignoring message from unexpected topic ${message.topic}`);
      return;
    }

    let payload: { id?: string };
    try {
      payload = JSON.parse((message.value || '').toString());
      if (typeof payload !== 'object' || payload === null) {
        throw new Error('message is not a JSON object');
      }
      const missing = missingField(payload, route.required);
      if (missing) {
        throw new Error(`message has no ${missing}`);
      }
    } catch (error) {
      logger.error(
        `Unreadable message on ${message.topic}, sending it to ${route.deadLetterTopic}`,
        error,
      );
      await this.deadLetter(route.deadLetterTopic, message);
      return;
    }

    try {
      await route.deliver(payload as never);
      logger.info(`Handled ${message.topic} message ${payload.id}`);
    } catch (error) {
      logger.error(
        `Failed to deliver ${message.topic} message ${payload.id}, sending it to ${route.deadLetterTopic}`,
        error,
      );
      await this.deadLetter(route.deadLetterTopic, message);
    }
  }
}
