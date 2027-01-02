import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockDevice } from '@testUtils';
import logger from '@logger';
import DeviceRepositoryImpl from './DeviceRepositoryImpl';
import { createMockDeviceDatabaseEntity, createMockUserDatabaseEntity } from '../test/utils';
import DatabaseRepository from '../DatabaseRepository';
import DeviceModel from './Device.model';
import UserModel from '../users/User.model';

describe('DeviceRepository', () => {
  const mockUserRepo = mock<DatabaseRepository<UserModel>>();
  const mockDatabaseRepo = mock<DatabaseRepository<DeviceModel>>();
  const deviceRepository = new DeviceRepositoryImpl(mockUserRepo, mockDatabaseRepo);

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create new device', () => {
    it('should throw error when user does not exist', async () => {
      const token = faker.datatype.uuid();
      const userId = faker.datatype.uuid();

      mockUserRepo.findOneBy.mockResolvedValue(null);

      const mockDevice = createMockDevice({ token, userId });

      await expect(deviceRepository.create(mockDevice)).rejects.toThrowError();

      expect(mockDatabaseRepo.save).toBeCalledTimes(0);
      expect(mockUserRepo.findOneBy).toBeCalledWith({ uid: userId });
    });

    it('should successfully', async () => {
      const token = faker.datatype.uuid();
      const userId = faker.datatype.uuid();

      const mockDevice = createMockDevice({ token, userId });

      const mockUserEntity = createMockUserDatabaseEntity({
        uid: userId,
        devices: [{ ...mockDevice }],
      });
      const mockDeviceEntity = createMockDeviceDatabaseEntity({
        ...mockDevice,
        user: mockUserEntity,
      });

      mockUserRepo.findOneBy.mockResolvedValue(mockUserEntity);
      mockDatabaseRepo.save.mockResolvedValue(mockDeviceEntity);

      await expect(deviceRepository.create(mockDevice)).resolves.toEqual(mockDevice);

      expect(mockUserRepo.findOneBy).toBeCalledWith({ uid: userId });
      // The saved device references the stored user row, so it gets that row's id as foreign key
      expect(mockDatabaseRepo.save.mock.calls[0][0].user).toBe(mockUserEntity);
    });
  });

  describe('find device by ID', () => {
    const id = faker.datatype.uuid();
    const userId = faker.datatype.uuid();

    it('should throw error if there is a failure to retrieve device', async () => {
      mockDatabaseRepo.findOne.mockRejectedValue(new Error('Failed to retrieve device'));

      await expect(deviceRepository.findById(id)).rejects.toThrowError();

      mockDatabaseRepo.findOne.calledWith({
        where: {
          deviceId: id,
        },
        relations: {
          user: true,
        },
      });
    });

    it('should return null if device does not exist', async () => {
      mockDatabaseRepo.findOne.mockResolvedValue(null);

      await expect(deviceRepository.findById(id)).resolves.toEqual(null);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          deviceId: id,
        },
        relations: {
          user: true,
        },
      });
    });

    it('should return device if device exists', async () => {
      const mockDevice = createMockDevice({ id, userId });
      const mockUserEntity = createMockUserDatabaseEntity({
        uid: userId,
        devices: [{ ...mockDevice }],
      });

      const mockDeviceEntity = createMockDeviceDatabaseEntity({
        token: mockDevice.token,
        deviceId: id,
        type: mockDevice.type,
        lastLoggedInAt: mockDevice.lastLoggedInAt,
        createdOn: mockDevice.createdOn,
        updatedOn: mockDevice.updatedOn,
        user: mockUserEntity,
      });

      mockDatabaseRepo.findOne.mockResolvedValue(mockDeviceEntity);

      await expect(deviceRepository.findById(id)).resolves.toEqual(mockDevice);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          deviceId: id,
        },
        relations: {
          user: true,
        },
      });
    });
  });

  describe('find devices by type', () => {
    const id = faker.datatype.uuid();
    const type = faker.word.noun();
    const userId = faker.datatype.uuid();

    it('should throw error if there is a failure to retrieve devices', async () => {
      mockDatabaseRepo.findBy.mockRejectedValue(new Error('Failed to retrieve devices by type'));

      await expect(deviceRepository.findAllByType(type)).rejects.toThrowError();

      mockDatabaseRepo.findBy.calledWith({ type });
    });

    it('should return empty list [] if devices do not exist', async () => {
      mockDatabaseRepo.findBy.mockResolvedValue([]);

      await expect(deviceRepository.findAllByType(type)).resolves.toEqual([]);

      mockDatabaseRepo.findBy.calledWith({ type });
    });

    it('should return devices by type', async () => {
      const mockDevice = createMockDevice({ id, userId, type });
      const mockUserEntity = createMockUserDatabaseEntity({
        uid: userId,
        devices: [{ ...mockDevice }],
      });

      const mockDeviceEntity = createMockDeviceDatabaseEntity({
        token: mockDevice.token,
        deviceId: id,
        type: type,
        lastLoggedInAt: mockDevice.lastLoggedInAt,
        createdOn: mockDevice.createdOn,
        updatedOn: mockDevice.updatedOn,
        user: mockUserEntity,
      });

      mockDatabaseRepo.findBy.mockResolvedValue([mockDeviceEntity]);

      await expect(deviceRepository.findAllByType(type)).resolves.toEqual([mockDevice]);

      mockDatabaseRepo.findBy.calledWith({ type });
    });
  });

  describe('find device by token', () => {
    const id = faker.datatype.uuid();
    const token = faker.datatype.uuid();
    const userId = faker.datatype.uuid();

    it('should throw error if there is a failure to retrieve device', async () => {
      mockDatabaseRepo.findOne.mockRejectedValue(new Error('Failed to retrieve device'));

      await expect(deviceRepository.findByToken(token)).rejects.toThrowError();

      mockDatabaseRepo.findOne.calledWith({
        where: {
          token,
        },
        relations: {
          user: true,
        },
      });
    });

    it('should return null if device does not exist', async () => {
      mockDatabaseRepo.findOne.mockResolvedValue(null);

      await expect(deviceRepository.findByToken(token)).resolves.toEqual(null);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          token,
        },
        relations: {
          user: true,
        },
      });
    });

    it('should return device if device exists', async () => {
      const mockDevice = createMockDevice({ id, userId, token });
      const mockUserEntity = createMockUserDatabaseEntity({
        uid: userId,
        devices: [{ ...mockDevice }],
      });

      const mockDeviceEntity = createMockDeviceDatabaseEntity({
        token: token,
        deviceId: id,
        type: mockDevice.type,
        lastLoggedInAt: mockDevice.lastLoggedInAt,
        createdOn: mockDevice.createdOn,
        updatedOn: mockDevice.updatedOn,
        user: mockUserEntity,
      });

      mockDatabaseRepo.findOne.mockResolvedValue(mockDeviceEntity);

      await expect(deviceRepository.findByToken(token)).resolves.toEqual(mockDevice);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          token,
        },
        relations: {
          user: true,
        },
      });
    });
  });

  describe('update device info', () => {
    const id = faker.datatype.uuid();
    const token = faker.datatype.uuid();
    const userId = faker.datatype.uuid();
    const mockDevice = createMockDevice({ id, userId, token });
    const mockUserEntity = createMockUserDatabaseEntity({
      uid: userId,
      devices: [{ ...mockDevice }],
    });

    const mockDeviceEntity = createMockDeviceDatabaseEntity({
      token: token,
      deviceId: id,
      type: mockDevice.type,
      lastLoggedInAt: mockDevice.lastLoggedInAt,
      createdOn: mockDevice.createdOn,
      updatedOn: mockDevice.updatedOn,
      user: mockUserEntity,
    });

    it('should throw error if there is a failure to retrieve device', async () => {
      mockDatabaseRepo.findOneBy.mockRejectedValue(new Error('Failed to retrieve device'));

      await expect(deviceRepository.updateInfo(mockDevice)).rejects.toThrowError();

      expect(mockDatabaseRepo.update).toBeCalledTimes(0);

      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
    });

    it('should throw error if device does not exist', async () => {
      mockDatabaseRepo.findOneBy.mockResolvedValue(null);

      await expect(deviceRepository.updateInfo(mockDevice)).rejects.toThrowError();

      expect(mockDatabaseRepo.update).toBeCalledTimes(0);

      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
    });

    it('should throw error if device exists, but there is a failure to update device info', async () => {
      mockDatabaseRepo.findOneBy.mockResolvedValue(mockDeviceEntity);
      mockDatabaseRepo.update.mockRejectedValue(new Error('Failed to update device'));

      await expect(deviceRepository.updateInfo(mockDevice)).rejects.toThrowError();

      mockDatabaseRepo.update.calledWith({ deviceId: id }, mockDeviceEntity);
      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
    });

    it('should successfully update device', async () => {
      mockDatabaseRepo.findOneBy.mockResolvedValue(mockDeviceEntity);
      mockDatabaseRepo.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      await expect(deviceRepository.updateInfo(mockDevice)).resolves.toEqual(mockDevice);

      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
      mockDatabaseRepo.update.calledWith({ deviceId: id }, mockDeviceEntity);
    });
  });

  describe('delete device', () => {
    const id = faker.datatype.uuid();
    const token = faker.datatype.uuid();
    const userId = faker.datatype.uuid();
    const mockDevice = createMockDevice({ id, userId, token });
    const mockUserEntity = createMockUserDatabaseEntity({
      uid: userId,
      devices: [{ ...mockDevice }],
    });

    const mockDeviceEntity = createMockDeviceDatabaseEntity({
      token: token,
      deviceId: id,
      type: mockDevice.type,
      lastLoggedInAt: mockDevice.lastLoggedInAt,
      createdOn: mockDevice.createdOn,
      updatedOn: mockDevice.updatedOn,
      user: mockUserEntity,
    });

    it('should throw error if there is a failure to retrieve device', async () => {
      mockDatabaseRepo.findOneBy.mockRejectedValue(new Error('Failed to retrieve device'));

      await expect(deviceRepository.remove(mockDevice)).rejects.toThrowError();

      expect(mockDatabaseRepo.delete).toBeCalledTimes(0);

      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
    });

    it('should throw error if device does not exist', async () => {
      mockDatabaseRepo.findOneBy.mockResolvedValue(null);

      await expect(deviceRepository.remove(mockDevice)).rejects.toThrowError();

      expect(mockDatabaseRepo.delete).toBeCalledTimes(0);

      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
    });

    it('should throw error if device exists, but there is a failure to delete device', async () => {
      mockDatabaseRepo.findOneBy.mockResolvedValue(mockDeviceEntity);
      mockDatabaseRepo.delete.mockRejectedValue(new Error('Failed to delete device'));

      await expect(deviceRepository.remove(mockDevice)).rejects.toThrowError();

      mockDatabaseRepo.delete.calledWith({ deviceId: id });
      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
    });

    it('should successfully delete device', async () => {
      mockDatabaseRepo.findOneBy.mockResolvedValue(mockDeviceEntity);
      mockDatabaseRepo.delete.mockResolvedValue({ affected: 1, raw: {} });

      await expect(deviceRepository.remove(mockDevice)).resolves.toEqual(undefined);

      mockDatabaseRepo.findOneBy.calledWith({ deviceId: id });
      mockDatabaseRepo.delete.calledWith({ deviceId: id });
    });
  });
});
