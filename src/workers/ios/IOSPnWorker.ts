import config from '../../config';
import amqplib from 'amqplib';

const {
  queue: {
    host,
    user,
    password,
    queues: {
      iosPn: { name, dlx },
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

  channel.assertQueue(name, {
    durable: true,
    deadLetterExchange: dlx,
  });

  channel.consume(name, (message: unknown) => {
    console.log(`[IOSPnWorker]: Received message: ${message}`);
  });
})();
