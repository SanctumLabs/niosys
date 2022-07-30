import config from '../../config';
import amqplib from 'amqplib';

const {
  queue: {
    host,
    user,
    password,
    queues: {
      sms: { retryQueue, dlx, dltQueue },
    },
  },
} = config;

export default (async () => {
  const connection = await amqplib.connect({
    hostname: host,
    username: user,
    password,
  });

  const channel = await connection.createChannel();

  channel.assertQueue(retryQueue, {
    durable: true,
    deadLetterExchange: dlx,
  });

  // prefetch only 1 message. This will tell the broker to only send 1 message to this worker
  channel.prefetch(1);

  channel.consume(
    retryQueue,
    (message: amqplib.ConsumeMessage | null) => {
      if (message) {
        try {
          console.log(`[SmsWorker]: Received message content: ${JSON.stringify(message.content)}`);
          console.log(`[SmsWorker]: Received message fields: ${JSON.stringify(message.fields)}`);
          console.log(
            `[SmsWorker]: Received message properties: ${JSON.stringify(message.properties)}`,
          );

          channel.ack(message);
        } catch (error) {
          const { timestamp, correlationId, messageId, contentType } = message.properties;

          // send to dlt queue
          channel.assertQueue(dltQueue, {
            durable: true,
            deadLetterExchange: dlx,
          });

          channel.sendToQueue(dltQueue, message.content, {
            persistent: true,
            contentType,
            timestamp,
            correlationId,
            messageId,
          });
        }
      }
    },
    {
      noAck: false,
    },
  );
})();
