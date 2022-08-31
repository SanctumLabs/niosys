import { hashFn } from './hash';

describe('Hash', () => {
  describe('hashFn', () => {
    it('should hash a buffer object returning unique values for each buffer', () => {
      const notificationOne = { email: 'johndoe@example.com', name: 'John Doe' };
      const notificationTwo = { email: 'janedoe@example.com', name: 'Jane Dee' };

      const notificationBufferOne = Buffer.from(JSON.stringify(notificationOne));
      const notificationBufferTwo = Buffer.from(JSON.stringify(notificationTwo));

      const firstBuffer = hashFn(notificationBufferOne);
      const secondBuffer = hashFn(notificationBufferTwo);

      expect(firstBuffer === secondBuffer).toBeFalsy();
    });

    it('should hash a buffer object returning same values for each buffer', () => {
      const notificationOne = { email: 'johndoe@example.com', name: 'John Doe' };
      const notificationTwo = { email: 'johndoe@example.com', name: 'John Doe' };

      const notificationBufferOne = Buffer.from(JSON.stringify(notificationOne));
      const notificationBufferTwo = Buffer.from(JSON.stringify(notificationTwo));

      const firstBuffer = hashFn(notificationBufferOne);
      const secondBuffer = hashFn(notificationBufferTwo);

      expect(firstBuffer).toEqual(secondBuffer);
    });

    it('should hash complex notification objects returning same id for same notification', () => {
      const notificationOne = {
        id: 'C61n7d4MdJqHV_jE7_-An',
        user: {
          id: 'PHIqlLHY3FScy40seSiwu',
          email: 'lusinabrian@gmail.com',
          phone: '+254723704120',
          deviceTokens: ['ngaofneaopfuenofue'],
        },
        push: {
          title: 'Test message',
          message: 'Push message',
        },
        publishedAt: '2022-07-29T05:49:34.155Z',
      };

      const notificationTwo = {
        id: 'C61n7d4MdJqHV_jE7_-An',
        user: {
          id: 'PHIqlLHY3FScy40seSiwu',
          email: 'lusinabrian@gmail.com',
          phone: '+254723704120',
          deviceTokens: ['ngaofneaopfuenofue'],
        },
        push: {
          title: 'Test message',
          message: 'Push message',
        },
        publishedAt: '2022-07-29T05:49:34.155Z',
      };

      const notificationOneStr = JSON.stringify(notificationOne);
      const notificationTwoStr = JSON.stringify(notificationTwo);

      const notificationBufferOne = Buffer.from(notificationOneStr);
      const notificationBufferTwo = Buffer.from(notificationTwoStr);

      const firstBufferHash = hashFn(notificationBufferOne);
      const secondBufferHash = hashFn(notificationBufferTwo);

      expect(firstBufferHash).toEqual(secondBufferHash);
    });
  });
});
