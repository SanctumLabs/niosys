import { createMockUser } from '@testUtils/data/mockUser';
import Notification from './Notification';

describe('Notification', () => {
  it('should throw for missing sms, email & push types of notifications', () => {
    const mockUser = createMockUser({});
    const publishedAt = new Date();
    const notificationProps = {
      user: mockUser,
      publishedAt,
    };

    const expectedError = new Error(
      `Invalid Notification. Empty for sms, email & push. Notification will not be sent. At least 1 type must exist`,
    );
    expect(() => {
      Notification.create(notificationProps);
    }).toThrow(expectedError);
  });
});
