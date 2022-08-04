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
  });
});
