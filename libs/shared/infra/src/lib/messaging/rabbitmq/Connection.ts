import amqplib from 'amqplib';
import config from '@config';

const {
  broker: {
    rabbitmq: { host, user, password },
  },
} = config;

export default amqplib.connect({
  hostname: host,
  username: user,
  password,
});
