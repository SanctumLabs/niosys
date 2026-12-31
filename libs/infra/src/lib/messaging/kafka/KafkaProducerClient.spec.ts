const mockProducer = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  produce: jest.fn(),
  flush: jest.fn((_timeout: number, callback?: () => void) => callback && callback()),
  setPollInterval: jest.fn(),
  on: jest.fn(),
};

jest.mock('node-rdkafka', () => ({
  __esModule: true,
  default: { Producer: jest.fn(() => mockProducer) },
}));

import KafkaProducerClient from './KafkaProducerClient';

describe('KafkaProducerClient', () => {
  it('stays connected after producing so later messages can be sent', () => {
    const client = new KafkaProducerClient();
    const message = Buffer.from('{}');

    client.produce('email-topic', -1, message, null, 1700000000000);
    client.produce('email-topic', -1, message, null, 1700000000001);

    expect(mockProducer.produce).toBeCalledTimes(2);
    expect(mockProducer.disconnect).not.toBeCalled();
  });

  describe('produceAndAwait', () => {
    const deliveryReport = () =>
      mockProducer.on.mock.calls.find(([event]) => event === 'delivery-report')[1];

    it('resolves when the broker acknowledges the message', async () => {
      const client = new KafkaProducerClient();
      mockProducer.produce.mockImplementation((...args: unknown[]) =>
        deliveryReport()(null, { opaque: args[5] }),
      );

      await expect(client.produceAndAwait('dlt', -1, Buffer.from('{}'))).resolves.toBeUndefined();
    });

    it('rejects when delivery fails', async () => {
      const client = new KafkaProducerClient();
      mockProducer.produce.mockImplementation((...args: unknown[]) =>
        deliveryReport()(new Error('Broker: Message size too large'), { opaque: args[5] }),
      );

      await expect(client.produceAndAwait('dlt', -1, Buffer.from('{}'))).rejects.toThrow(
        'Message size too large',
      );
    });
  });
});
