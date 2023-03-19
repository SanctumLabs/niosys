import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import DeviceRepository from '../DeviceRepository';
import RegisterDevice from './RegisterDevice';
import { createMockDevice } from '@testUtils';
import logger from '@logger';

describe('RegisterDevice', () => {
  let registerDevice: RegisterDevice;
  let mockDeviceRepo: MockProxy<DeviceRepository>;

  beforeAll(() => {
    mockDeviceRepo = mock<DeviceRepository>();
    registerDevice = new RegisterDevice(mockDeviceRepo);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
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

      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrowError();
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

      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrowError();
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

      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrowError();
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

      await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrowError();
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

    await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrowError();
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

    await expect(registerDevice.execute(registerDeviceRequest)).rejects.toThrowError();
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
