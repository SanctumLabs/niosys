// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

import 'reflect-metadata';
import 'module-alias/register';
import container from '@di/container';
import types from '@di/modules';
import config from '@envConfig';
import logger from '@logger';
import KafkaConsumerClient from '@kafkaConsumerClient';
import KafkaProducerClient from '@kafkaProducerClient';
import { EmailSvc, PushNotificationSvc, SmsSvc } from '@core';
import NotificationConsumer from './NotificationConsumer';

const {
  delivery,
  broker: {
    kafka: { topics },
  },
} = config;

async function main() {
  const producer = container.get<KafkaProducerClient>(types.KafkaProducerClient);
  producer.connect();

  const notificationConsumer = new NotificationConsumer({
    topics: {
      email: topics.email,
      sms: topics.sms,
      androidPush: topics.androidpn,
      iosPush: topics.iospn,
    },
    emailSvc: container.get<EmailSvc>(types.EmailSvc),
    smsSvc: container.get<SmsSvc>(types.SmsSvc),
    androidPushSvc: container.get<PushNotificationSvc>(types.FcmNotificationSvc),
    iosPushSvc: container.get<PushNotificationSvc>(types.ApnNotificationSvc),
    deadLetter: (topic, message) =>
      producer.produceAndAwait(
        topic,
        -1,
        message.value || Buffer.from(''),
        message.key,
        Date.now(),
      ),
  });

  const consumer = container.get<KafkaConsumerClient>(types.KafkaConsumerClient);
  await consumer.connectAndWait();
  consumer.subscribe(notificationConsumer.topicNames);
  const modes = `email=${delivery.email} sms=${delivery.sms} push=${delivery.push}`;
  logger.info(`Consuming ${notificationConsumer.topicNames.join(', ')} with delivery ${modes}`);

  const shutdown = () => {
    logger.info('Stopping consumer');
    consumer.stop();
    consumer.disconnect();
    producer.disconnect();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  await consumer.consumeEach((message) => notificationConsumer.handle(message));
}

main().catch((error) => {
  logger.error('Consumer stopped on an error', error);
  process.exit(1);
});
