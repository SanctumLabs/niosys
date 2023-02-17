import { injectable } from 'inversify';
import amqplib from 'amqplib';
import Connection from './Connection';

@injectable()
export default class @rabbitMqClient {
  async connection(): Promise<amqplib.Connection> {
    return await Connection;
  }

  async channel(): Promise<amqplib.Channel> {
    return (await Connection).createChannel();
  }
}
