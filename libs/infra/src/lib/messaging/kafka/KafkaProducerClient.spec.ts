const mockProducer = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  produce: jest.fn(),
  flush: jest.fn((_timeout: number, callback?: () => void) => callback && callback()),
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
});
