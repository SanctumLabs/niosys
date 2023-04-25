import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockNotification } from '@testUtils';
import logger from '@logger';
import NotificationRepositoryImpl from './NotificationRepoImpl';
import {
  createMockEmailNotificationModel,
  createMockNotificationModel,
  createMockPushNotificationModel,
  createMockSmsNotificationModel,
} from '../test/utils';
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

    it('should throw error when there is a failure to save', async () => {
      mockDocumentRepository.save.mockRejectedValue(new Error('Failed to persist notification'));

      await expect(notificationRepository.create(mockNotification)).rejects.toThrowError();

      expect(mockDocumentRepository.save).toBeCalledTimes(1);
      mockDocumentRepository.save.calledWith(mockNotificationEntity);
    });

    it('should successfully create notification', async () => {
      mockDocumentRepository.save.mockResolvedValue({
        acknowledged: true,
        insertedId: new ObjectId(),
      });

      await expect(notificationRepository.create(mockNotification)).resolves.toEqual(
        mockNotification,
      );

      expect(mockDocumentRepository.save).toBeCalledTimes(1);
      mockDocumentRepository.save.calledWith(mockNotificationEntity);
    });
  });

  describe('find notification', () => {
    const mockNotification = createMockNotification({});

    const {
      id,
      type,
      userId,
      createdOn,
      updatedOn,
      attempts,
      email: mockEmail,
      sms: mockSms,
      push: mockPush,
    } = mockNotification;

    const mockEmailNotificationModel = createMockEmailNotificationModel({
      id: mockEmail.id,
      subject: mockEmail.subject,
      message: mockEmail.message,
      to: mockEmail.recipientEmail,
      recipientName: mockEmail.recipientName,
      from: mockEmail.senderEmail,
      senderName: mockEmail.senderName,
      createdOn: mockEmail.createdOn,
      updatedOn: mockEmail.updatedOn,
      attachments: mockEmail.attachments?.map(({ filename, content, type }) => ({
        filename, content, type
      })),
      status: mockEmail.status,
    });

    const mockSmsNotificationModel = createMockSmsNotificationModel({
      id: mockSms?.id,
      createdOn: mockSms?.createdOn,
      updatedOn: mockSms?.updatedOn,
      message: mockSms?.message,
      sender: mockSms?.sender,
      phoneNumber: mockSms?.recipient,
      status: mockSms?.status,
    });

    const mockPushNotificationModel = createMockPushNotificationModel({
      id: mockPush?.id,
      title: mockPush?.title,
      message: mockPush?.message,
      deviceToken: mockPush?.token,
      status: mockPush?.status,
      createdOn: mockPush?.createdOn,
      updatedOn: mockPush?.updatedOn,
    });

    const mockNotificationModel = createMockNotificationModel({
      id: id.toValue(),
      type,
      uid: userId,
      createdOn,
      updatedOn,
      attempts,
      email: mockEmailNotificationModel,
      sms: mockSmsNotificationModel,
      push: mockPushNotificationModel,
    });

    describe('by ID', () => {
      it('should throw error when there is a failure to retrieve record', async () => {
        mockDocumentRepository.findOne.mockRejectedValue(
          new Error('Failed to find notification'),
        );

        await expect(
          notificationRepository.findById(mockNotification.id.toValue()),
        ).rejects.toThrowError();

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      });

      it('should successfully return notification', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(mockNotificationModel);

        await expect(
          notificationRepository.findById(mockNotification.id.toValue()),
        ).resolves.toEqual(mockNotification);

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      });

      it('should throw not found error if notification does not exist', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(null);

        await expect(
          notificationRepository.findById(mockNotification.id.toValue()),
        ).rejects.toThrowError();

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      });
    });

    describe('by User ID', () => {
      it('should throw error when there is a failure to retrieve records for user', async () => {
        mockDocumentRepository.find.mockRejectedValue(
          new Error('Failed to find notifications'),
        );

        await expect(
          notificationRepository.findAllByUser(mockNotification.userId),
        ).rejects.toThrowError();

        expect(mockDocumentRepository.find).toBeCalledTimes(1);
        mockDocumentRepository.find.calledWith({ uid: mockNotification.userId });
      });

      it('should successfully return notifications', async () => {
        // @ts-ignore
        mockDocumentRepository.find.mockResolvedValue({
          toArray() {           
            return Promise.resolve([mockNotificationModel])
          },
        });

        await expect(
          notificationRepository.findAllByUser(mockNotification.userId),
        ).resolves.toEqual([mockNotification]);

        expect(mockDocumentRepository.find).toBeCalledTimes(1);
        mockDocumentRepository.find.calledWith({ uid: mockNotification.userId });
      });
    });

    describe('by type', () => {
      it('should throw error when there is a failure to retrieve records by type', async () => {
        mockDocumentRepository.find.mockRejectedValue(
          new Error('Failed to find notifications'),
        );

        await expect(
          notificationRepository.findAllByType(mockNotification.type),
        ).rejects.toThrowError();

        expect(mockDocumentRepository.find).toBeCalledTimes(1);
        mockDocumentRepository.find.calledWith({ type: mockNotification.type });
      });

      it('should successfully return notifications', async () => {
        // @ts-ignore
        mockDocumentRepository.find.mockResolvedValue({
          toArray() {           
            return Promise.resolve([mockNotificationModel])
          },
        });

        await expect(
          notificationRepository.findAllByType(mockNotification.type),
        ).resolves.toEqual([mockNotification]);

        expect(mockDocumentRepository.find).toBeCalledTimes(1);
        mockDocumentRepository.find.calledWith({ type: mockNotification.type });
      });
    });

    describe('if exists', () => {
      it('should throw error when there is a failure to retrieve records by type', async () => {
        mockDocumentRepository.findOne.mockRejectedValue(
          new Error('Failed to find notifications'),
        );

        await expect(
          notificationRepository.exists(mockNotification),
        ).rejects.toThrowError();

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      });

      it('should successfully return true if exists', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(mockNotificationModel);

        await expect(
          notificationRepository.exists(mockNotification),
        ).resolves.toEqual(true);

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      });

      it('should successfully return false if does not exist', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(null);

        await expect(
          notificationRepository.exists(mockNotification),
        ).resolves.toEqual(false);

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      });
    });
  });

  describe('update notification', () => {
    const mockNotification = createMockNotification({});

    const {
      id,
      type,
      userId,
      createdOn,
      updatedOn,
      attempts,
      email: mockEmail,
      sms: mockSms,
      push: mockPush,
    } = mockNotification;

    const mockEmailNotificationModel = createMockEmailNotificationModel({
      id: mockEmail.id,
      subject: mockEmail.subject,
      message: mockEmail.message,
      to: mockEmail.recipientEmail,
      recipientName: mockEmail.recipientName,
      from: mockEmail.senderEmail,
      senderName: mockEmail.senderName,
      createdOn: mockEmail.createdOn,
      updatedOn: mockEmail.updatedOn,
      attachments: mockEmail.attachments?.map(({ filename, content, type }) => ({
        filename, content, type
      })),
      status: mockEmail.status,
    });

    const mockSmsNotificationModel = createMockSmsNotificationModel({
      id: mockSms?.id,
      createdOn: mockSms?.createdOn,
      updatedOn: mockSms?.updatedOn,
      message: mockSms?.message,
      sender: mockSms?.sender,
      phoneNumber: mockSms?.recipient,
      status: mockSms?.status,
    });

    const mockPushNotificationModel = createMockPushNotificationModel({
      id: mockPush?.id,
      title: mockPush?.title,
      message: mockPush?.message,
      deviceToken: mockPush?.token,
      status: mockPush?.status,
      createdOn: mockPush?.createdOn,
      updatedOn: mockPush?.updatedOn,
    });

    const mockNotificationModel = createMockNotificationModel({
      id: id.toValue(),
      type,
      uid: userId,
      createdOn,
      updatedOn,
      attempts,
      email: mockEmailNotificationModel,
      sms: mockSmsNotificationModel,
      push: mockPushNotificationModel,
    });

    it('should throw error when there is a failure to retrieve record', async () => {
      mockDocumentRepository.findOne.mockRejectedValue(
        new Error('Failed to find notification'),
      );

      await expect(
        notificationRepository.update(mockNotification),
      ).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
    });

    it('should successfully update notification', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(mockNotificationModel);
      mockDocumentRepository.update.mockResolvedValue({
        acknowledged: true,
        matchedCount: 1,
        modifiedCount: 1,
        upsertedCount: 0,
        upsertedId: new ObjectId()
      });

      await expect(
        notificationRepository.update(mockNotification),
      ).resolves.toEqual(mockNotification);

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      expect(mockDocumentRepository.update).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      mockDocumentRepository.update.calledWith(
        { id: mockNotification.id.toValue() },
        {
          $set: {
            uid: userId,
            email: mockEmailNotificationModel,
            sms: mockSmsNotificationModel,
            push: mockPushNotificationModel,
            attempts,
            updatedOn,
          },
        },
        { upsert: false },        
      );
    });

    it('should throw error if failure to update notification', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(mockNotificationModel);
      mockDocumentRepository.update.mockRejectedValue(new Error('Failed to update notification'));

      await expect(
        notificationRepository.update(mockNotification),
      ).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      expect(mockDocumentRepository.update).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
      mockDocumentRepository.update.calledWith(
        { id: mockNotification.id.toValue() },
        {
          $set: {
            uid: userId,
            email: mockEmailNotificationModel,
            sms: mockSmsNotificationModel,
            push: mockPushNotificationModel,
            attempts,
            updatedOn,
          },
        },
        { upsert: false },        
      );
    });

    it('should throw not found error if notification does not exist', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(null);

      await expect(
        notificationRepository.update(mockNotification),
      ).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({ id: mockNotification.id.toValue() });
    });
  })

  describe('delete notification', () => {
    const mockNotification = createMockNotification({});

    const {
      id,
      type,
      userId,
      createdOn,
      updatedOn,
      attempts,
      email: mockEmail,
      sms: mockSms,
      push: mockPush,
    } = mockNotification;

    const mockEmailNotificationModel = createMockEmailNotificationModel({
      id: mockEmail.id,
      subject: mockEmail.subject,
      message: mockEmail.message,
      to: mockEmail.recipientEmail,
      recipientName: mockEmail.recipientName,
      from: mockEmail.senderEmail,
      senderName: mockEmail.senderName,
      createdOn: mockEmail.createdOn,
      updatedOn: mockEmail.updatedOn,
      attachments: mockEmail.attachments?.map(({ filename, content, type }) => ({
        filename, content, type
      })),
      status: mockEmail.status,
    });

    const mockSmsNotificationModel = createMockSmsNotificationModel({
      id: mockSms?.id,
      createdOn: mockSms?.createdOn,
      updatedOn: mockSms?.updatedOn,
      message: mockSms?.message,
      sender: mockSms?.sender,
      phoneNumber: mockSms?.recipient,
      status: mockSms?.status,
    });

    const mockPushNotificationModel = createMockPushNotificationModel({
      id: mockPush?.id,
      title: mockPush?.title,
      message: mockPush?.message,
      deviceToken: mockPush?.token,
      status: mockPush?.status,
      createdOn: mockPush?.createdOn,
      updatedOn: mockPush?.updatedOn,
    });

    const mockNotificationModel = createMockNotificationModel({
      id: id.toValue(),
      type,
      uid: userId,
      createdOn,
      updatedOn,
      attempts,
      email: mockEmailNotificationModel,
      sms: mockSmsNotificationModel,
      push: mockPushNotificationModel,
    });

    it('should throw error when there is a failure to remove record', async () => {
      mockDocumentRepository.delete.mockRejectedValue(
        new Error('Failed to find notification'),
      );

      await expect(
        notificationRepository.delete(mockNotification),
      ).rejects.toThrowError();

      expect(mockDocumentRepository.delete).toBeCalledTimes(1);
      mockDocumentRepository.delete.calledWith({ id: mockNotification.id.toValue() });
    });

    it('should successfully delete notification', async () => {
      mockDocumentRepository.delete.mockResolvedValue({
        acknowledged: true,
        deletedCount: 1,
      });

      await expect(
        notificationRepository.delete(mockNotification),
      ).resolves.toEqual(undefined);

      expect(mockDocumentRepository.delete).toBeCalledTimes(1);
      mockDocumentRepository.delete.calledWith({ id: mockNotification.id.toValue() });
    });
  })
});
