import { mock } from 'jest-mock-extended';
import logger from '@logger';
import { EmailSvc, PushNotificationSvc, SmsSvc } from '@core';
import NotificationConsumer, { ConsumedMessage } from './NotificationConsumer';

describe('NotificationConsumer', () => {
  const emailSvc = mock<EmailSvc>();
  const smsSvc = mock<SmsSvc>();
  const androidPushSvc = mock<PushNotificationSvc>();
  const iosPushSvc = mock<PushNotificationSvc>();
  const deadLetter = jest.fn();

  const consumer = new NotificationConsumer({
    topics: {
      email: { name: 'email-topic', deadLetterTopic: 'email-dlt' },
      sms: { name: 'sms-topic', deadLetterTopic: 'sms-dlt' },
      androidPush: { name: 'android-pn-topic', deadLetterTopic: 'android-dlt' },
      iosPush: { name: 'iospn-topic', deadLetterTopic: 'ios-dlt' },
    },
    emailSvc,
    smsSvc,
    androidPushSvc,
    iosPushSvc,
    deadLetter,
  });

  const message = (topic: string, payload: unknown): ConsumedMessage => ({
    topic,
    value: Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload)),
  });

  const push = { id: 'p1', token: 'tok-1', title: 'Hello', message: 'Hi' };

  beforeEach(() => {
    jest.resetAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'info').mockImplementation((): any => {});
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  it('subscribes to the four notification topics', () => {
    expect(consumer.topicNames.sort()).toEqual(
      ['android-pn-topic', 'email-topic', 'iospn-topic', 'sms-topic'].sort(),
    );
  });

  it('delivers an email message to the email service', async () => {
    await consumer.handle(
      message('email-topic', {
        id: 'e1',
        userId: 'u1',
        to: { email: 'ada@example.com', name: 'Ada Lovelace' },
        subject: 'Hello',
        message: 'Hi Ada',
        attachments: [],
      }),
    );

    expect(emailSvc.sendEmail).toBeCalledWith({
      from: undefined,
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      subject: 'Hello',
      message: 'Hi Ada',
      attachments: [],
    });
    expect(deadLetter).not.toBeCalled();
  });

  it('delivers an sms message to the sms service', async () => {
    await consumer.handle(
      message('sms-topic', { id: 's1', recipient: '+254712345678', message: 'Hi' }),
    );

    expect(smsSvc.sendSms).toBeCalledWith({
      sender: undefined,
      recipient: '+254712345678',
      message: 'Hi',
    });
  });

  it('delivers android and ios push messages to their own services', async () => {
    await consumer.handle(message('android-pn-topic', push));
    await consumer.handle(message('iospn-topic', push));

    expect(androidPushSvc.pushNotification).toBeCalledWith({
      token: 'tok-1',
      title: 'Hello',
      message: 'Hi',
    });
    expect(iosPushSvc.pushNotification).toBeCalledWith({
      token: 'tok-1',
      title: 'Hello',
      message: 'Hi',
    });
  });

  it('sends a message that fails delivery to the dead-letter topic and resolves', async () => {
    androidPushSvc.pushNotification.mockRejectedValue(new Error('provider down'));
    const failing = message('android-pn-topic', push);

    await expect(consumer.handle(failing)).resolves.toBeUndefined();

    expect(deadLetter).toBeCalledWith('android-dlt', failing);
  });

  it('sends an unreadable message to the dead-letter topic without delivering it', async () => {
    const unreadable = message('sms-topic', 'not json');

    await consumer.handle(unreadable);

    expect(smsSvc.sendSms).not.toBeCalled();
    expect(deadLetter).toBeCalledWith('sms-dlt', unreadable);
  });

  it('ignores messages from other topics', async () => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'warn').mockImplementation((): any => {});

    await consumer.handle(message('other-topic', push));

    expect(deadLetter).not.toBeCalled();
    expect(androidPushSvc.pushNotification).not.toBeCalled();
  });

  it('sends a JSON null payload to the dead-letter topic', async () => {
    const nullPayload = message('email-topic', 'null');

    await expect(consumer.handle(nullPayload)).resolves.toBeUndefined();

    expect(emailSvc.sendEmail).not.toBeCalled();
    expect(deadLetter).toBeCalledWith('email-dlt', nullPayload);
  });

  it('rejects, so the offset is not committed, when the dead-letter write fails', async () => {
    smsSvc.sendSms.mockRejectedValue(new Error('gateway down'));
    deadLetter.mockRejectedValue(new Error('broker unavailable'));

    await expect(
      consumer.handle(
        message('sms-topic', { id: 's2', recipient: '+254712345678', message: 'Hi' }),
      ),
    ).rejects.toThrow('broker unavailable');
  });

  it.each([
    ['email-topic', { id: 'e2', to: {}, subject: 'Hello', message: 'Hi' }, 'email-dlt'],
    ['sms-topic', { id: 's3', message: 'Hi' }, 'sms-dlt'],
    // a push record in the pre-#1450 entity shape: fields nested under entity
    [
      'android-pn-topic',
      { _id: { value: 'p9' }, entity: { token: 't', title: 'T', message: 'M' } },
      'android-dlt',
    ],
    ['iospn-topic', { id: 'p2', token: 'tok-1', title: '', message: 'Hi' }, 'ios-dlt'],
  ])(
    'dead-letters a %s message missing a required field without delivering it',
    async (topic, payload, dlt) => {
      const incomplete = message(topic, payload);

      await consumer.handle(incomplete);

      expect(emailSvc.sendEmail).not.toBeCalled();
      expect(smsSvc.sendSms).not.toBeCalled();
      expect(androidPushSvc.pushNotification).not.toBeCalled();
      expect(iosPushSvc.pushNotification).not.toBeCalled();
      expect(deadLetter).toBeCalledWith(dlt, incomplete);
    },
  );
});
