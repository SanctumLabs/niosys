import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import DeviceRepository from '../DeviceRepository';
import RegisterDevice from './RegisterDevice';
import { createMockDevice } from '@testUtils/data/mockDevice';
import { RegisterDeviceRequest } from './RegisterDevice.types';

describe('RegisterDevice', () => {
  let registerDevice: RegisterDevice;
  let mockDeviceRepo: MockProxy<DeviceRepository>;

  beforeAll(() => {
    mockDeviceRepo = mock<DeviceRepository>();
    registerDevice = new RegisterDevice(mockDeviceRepo);
  });

  describe('should throw error if there is a validation error', () => {
    it('with invalid token provided', async () => {
      const token = '';
      const type = faker.internet.userAgent();
      const lastLoggedInAt = faker.date.recent();
      const userId = faker.datatype.uuid();

      const registerDeviceRequest: RegisterDeviceRequest = {
        token,
        type,
        lastLoggedInAt,
        userId,
      };

      const errorMessage = `device token ${token} must be defined`;
      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrow(errorMessage);
    });

    it('with invalid device type provided', async () => {
      const token = faker.datatype.uuid();
      const type = '';
      const lastLoggedInAt = faker.date.recent();
      const userId = faker.datatype.uuid();

      const registerDeviceRequest: RegisterDeviceRequest = {
        token,
        type,
        lastLoggedInAt,
        userId,
      };

      const errorMessage = `device type ${type} must be defined`;
      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrow(errorMessage);
    });

    it('with invalid last logged in provided, i.e. in the future', async () => {
      const token = faker.datatype.uuid();
      const type = faker.internet.userAgent();
      const lastLoggedInAt = faker.date.future();
      const userId = faker.datatype.uuid();

      const registerDeviceRequest: RegisterDeviceRequest = {
        token,
        type,
        lastLoggedInAt,
        userId,
      };

      const errorMessage = `lastLoggedInAt ${lastLoggedInAt} can not be set in the future`;
      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrow(errorMessage);
    });

    it('with invalid userID provided', async () => {
      const token = faker.datatype.uuid();
      const type = faker.internet.userAgent();
      const lastLoggedInAt = faker.date.future();
      const userId = '';

      const registerDeviceRequest: RegisterDeviceRequest = {
        token,
        type,
        lastLoggedInAt,
        userId,
      };

      const errorMessage = `userId ${userId} must be defined`;
      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrow(errorMessage);
    });
  });

  it('should throw DeviceAlreadyExists if device already exists with the given token', async () => {
    const token = faker.datatype.uuid();
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.recent();
    const userId = faker.datatype.uuid();

    const registerDeviceRequest: RegisterDeviceRequest = {
      token,
      type,
      lastLoggedInAt,
      userId,
    };

    mockDeviceRepo.exists.mockResolvedValue(true);

    const errorMessage = `The device associated with the token ${token} already exists`;
    await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrow(errorMessage);
  });

  it('should throw DeviceRegistrationException if there is an error registering a new device', async () => {
    const token = faker.datatype.uuid();
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.recent();
    const userId = faker.datatype.uuid();

    const registerDeviceRequest: RegisterDeviceRequest = {
      token,
      type,
      lastLoggedInAt,
      userId,
    };

    mockDeviceRepo.exists.mockResolvedValue(false);

    const errorMessage = 'Failed to register device';
    mockDeviceRepo.create.mockRejectedValue(new Error(errorMessage));

    await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrow(errorMessage);
  });

  it('should return newly registered device if there is a success registering a new device', async () => {
    const token = faker.datatype.uuid();
    const type = faker.internet.userAgent();
    const lastLoggedInAt = faker.date.recent();
    const userId = faker.datatype.uuid();

    const registerDeviceRequest: RegisterDeviceRequest = {
      token,
      type,
      lastLoggedInAt,
      userId,
    };

    const device = createMockDevice({ token, type, lastLoggedInAt, userId });

    mockDeviceRepo.exists.mockResolvedValue(false);
    mockDeviceRepo.create.mockResolvedValue(device);

    await expect(registerDevice.execute(registerDeviceRequest)).resolves.toEqual(device);

    mockDeviceRepo.exists.calledWith(device);
    mockDeviceRepo.create.calledWith(device);
  });
});
