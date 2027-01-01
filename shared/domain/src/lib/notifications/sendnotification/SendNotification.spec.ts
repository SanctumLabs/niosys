import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockUser, createMockUserPrefs } from '@testUtils';
import logger from '@logger';
import SendNotification from './SendNotification';
import SendEmail from '../sendemail';
import SendSms from '../sendsms';
import { SendAndroidPushNotification, SendIosPushNotification } from '../sendpushnotification';
import UserRepository from '../../users/UserRepository';
import GetUserPrefs from '../../users/preferences/getUserPrefs';

describe('SendNotification', () => {
  const mockSendEmail = mock<SendEmail>();
  const mockSendSms = mock<SendSms>();
  const mockSendAndroidPn = mock<SendAndroidPushNotification>();
  const mockSendIosPn = mock<SendIosPushNotification>();
  const mockUserRepo = mock<UserRepository>();
  const mockGetUserPrefs = mock<GetUserPrefs>();

  const sendNotification = new SendNotification(
    mockSendEmail,
    mockSendSms,
    mockSendAndroidPn,
    mockSendIosPn,
    mockUserRepo,
    mockGetUserPrefs,
  );

  const userId = faker.datatype.uuid();
  const notificationType = 'ALERT';
  const email = { subject: faker.lorem.word(), message: faker.lorem.words() };
  const sms = { message: faker.lorem.words() };
  const phoneNumber = faker.phone.number('+48 91 ### ## ##');

  const prefs = (overrides: Parameters<typeof createMockUserPrefs>[0] = {}) =>
    createMockUserPrefs({
      userId,
      emailPrefs: [],
      smsPrefs: [],
      pushPrefs: [],
      ...overrides,
    });

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
    mockUserRepo.findById.mockResolvedValue(createMockUser({ id: userId }));
    mockSendEmail.execute.mockResolvedValue({ status: true, message: 'sent' });
    mockSendSms.execute.mockResolvedValue({ status: true, message: 'sent' });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('throws when the user does not exist', async () => {
    mockUserRepo.findById.mockResolvedValue(null);

    await expect(
      sendNotification.execute({ userId, notificationType, channels: { email } }),
    ).rejects.toThrowError();
  });

  it('sends one email to each distinct enabled address matching the notification type', async () => {
    const first = faker.internet.email();
    const second = faker.internet.email();
    mockGetUserPrefs.execute.mockResolvedValue(
      prefs({
        emailPrefs: [
          { email: first, enabled: true, notificationType },
          { email: first, enabled: true, notificationType },
          { email: second, enabled: true, notificationType },
          { email: faker.internet.email(), enabled: false, notificationType },
          { email: faker.internet.email(), enabled: true, notificationType: 'OTHER' },
        ],
      }),
    );

    const response = await sendNotification.execute({
      userId,
      notificationType,
      channels: { email },
    });

    expect(response.status).toBe(true);
    expect(mockSendEmail.execute).toBeCalledTimes(2);
    const recipients = mockSendEmail.execute.mock.calls.map(([request]) => request.email);
    expect(recipients).toEqual([first, second]);
  });

  it('sends an SMS without a sender to an enabled phone number', async () => {
    mockGetUserPrefs.execute.mockResolvedValue(
      prefs({ smsPrefs: [{ phoneNumber, enabled: true, notificationType }] }),
    );

    await sendNotification.execute({ userId, notificationType, channels: { sms } });

    expect(mockSendSms.execute).toBeCalledTimes(1);
    const [request] = mockSendSms.execute.mock.calls[0];
    expect(request.recipient).toEqual(phoneNumber);
    expect(request.sender).toBeUndefined();
  });

  it('does not fail when the email channel is omitted but the user has email preferences', async () => {
    mockGetUserPrefs.execute.mockResolvedValue(
      prefs({
        emailPrefs: [{ email: faker.internet.email(), enabled: true, notificationType }],
        smsPrefs: [{ phoneNumber, enabled: true, notificationType }],
      }),
    );

    const response = await sendNotification.execute({
      userId,
      notificationType,
      channels: { sms },
    });

    expect(response.status).toBe(true);
    expect(mockSendEmail.execute).toBeCalledTimes(0);
    expect(mockSendSms.execute).toBeCalledTimes(1);
  });

  it('reports that nothing was sent when no enabled preference matches', async () => {
    mockGetUserPrefs.execute.mockResolvedValue(
      prefs({ emailPrefs: [{ email: faker.internet.email(), enabled: false, notificationType }] }),
    );

    const response = await sendNotification.execute({
      userId,
      notificationType,
      channels: { email },
    });

    expect(response.status).toBe(false);
    expect(mockSendEmail.execute).toBeCalledTimes(0);
  });

  it('rejects instead of reporting success when a channel fails to publish', async () => {
    mockGetUserPrefs.execute.mockResolvedValue(
      prefs({ emailPrefs: [{ email: faker.internet.email(), enabled: true, notificationType }] }),
    );
    mockSendEmail.execute.mockRejectedValue(new Error('broker unavailable'));

    await expect(
      sendNotification.execute({ userId, notificationType, channels: { email } }),
    ).rejects.toThrowError();
  });

  it('reports that nothing was sent when the user has no preferences', async () => {
    const notFound = new Error('User preferences not found');
    notFound.name = 'USER_PREFERENCES_NOT_FOUND';
    mockGetUserPrefs.execute.mockRejectedValue(notFound);

    const response = await sendNotification.execute({
      userId,
      notificationType,
      channels: { email },
    });

    expect(response.status).toBe(false);
    expect(response.message).toContain('has no notification preferences');
    expect(mockSendEmail.execute).toBeCalledTimes(0);
  });
});
