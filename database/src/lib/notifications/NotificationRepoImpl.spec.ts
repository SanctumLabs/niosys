import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockNotification } from '@testUtils';
import logger from '@logger';
import NotificationRepositoryImpl from './NotificationRepoImpl';
import { createMockNotificationModel } from '../test/utils';
import { ObjectId } from 'mongodb';
import DocumentRepository from '../DocumentRepository';
import { NotificationModel } from './models';

describe('NotificationRepository', () => {
  const mockDocumentRepository = mock<DocumentRepository<NotificationModel>>();
  const notificationRepository = new NotificationRepositoryImpl(mockDocumentRepository);

  beforeEach(() => {
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create notification', () => {
    const mockNotification = createMockNotification({});
    const mockNotificationEntity = createMockNotificationModel({ ...mockNotification });

    it('should throw error when there is a failure', async () => {
      mockDocumentRepository.save.mockRejectedValue(
        new Error('Failed to persist notification'),
      );

      await expect(notificationRepository.create(mockNotification)).rejects.toThrowError();

      expect(mockDocumentRepository.save).toBeCalledTimes(1);
      mockDocumentRepository.save.calledWith(mockNotificationEntity);
    });

    it('should successfully create notification', async () => {
      mockDocumentRepository.save.mockResolvedValue({
        acknowledged: true,
        insertedId: new ObjectId(),
      });

      await expect(notificationRepository.create(mockNotification)).resolves.toEqual(mockNotification);

      expect(mockDocumentRepository.save).toBeCalledTimes(1);
      mockDocumentRepository.save.calledWith(mockNotificationEntity);
    });
  });

})