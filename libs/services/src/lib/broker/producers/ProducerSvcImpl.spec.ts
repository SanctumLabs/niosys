import 'reflect-metadata';
import { mock } from 'jest-mock-extended';
import KafkaProducerClient from '@kafkaProducerClient';
import logger from '@logger';
import ProducerSvcImpl from './ProducerSvcImpl';

class TestProducer extends ProducerSvcImpl<Record<string, unknown>> {
  constructor(client: KafkaProducerClient) {
    super('test-topic', -1);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore: the client is property-injected by inversify in the application
    this.kafkaProducerClient = client;
  }
}

describe('ProducerSvcImpl', () => {
  const client = mock<KafkaProducerClient>();
  const producer = new TestProducer(client);

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'info').mockImplementation((): any => {});
  });

  afterEach(() => jest.resetAllMocks());

  it('uses publishedAt in epoch milliseconds as the Kafka timestamp', async () => {
    const publishedAt = new Date('2024-05-17T10:00:00.000Z');

    await producer.publish({ id: '1', publishedAt });

    const [topic, partition, , , timestamp] = client.produce.mock.calls[0];
    expect(topic).toEqual('test-topic');
    expect(partition).toEqual(-1);
    expect(timestamp).toEqual(publishedAt.getTime());
  });

  it('publishes messages that have no publishedAt, such as SMS and push', async () => {
    const before = Date.now();

    await expect(producer.publish({ id: '1' })).resolves.toBeUndefined();

    const timestamp = client.produce.mock.calls[0][4] as number;
    expect(timestamp).toBeGreaterThanOrEqual(before);
  });
});
