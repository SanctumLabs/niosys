import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import DeviceRepository from '../DeviceRepository';
import GetDeviceById from './GetDeviceById';
import { createMockDevice } from '@testUtils/data/mockDevice';
import DeviceException from '../exceptions';

describe('GetDeviceById', () => {
  let getDeviceById: GetDeviceById;
  let mockDeviceRepo: MockProxy<DeviceRepository>;

  beforeAll(() => {
    mockDeviceRepo = mock<DeviceRepository>();
    getDeviceById = new GetDeviceById(mockDeviceRepo);
  });

  it('should throw Exception if there is a failure to fetch device by id from repository', async () => {
    const id = faker.datatype.uuid();
    const expectedError = new Error('Failed to find device');

    mockDeviceRepo.findById.mockRejectedValue(expectedError);

    await expect(getDeviceById.execute(id)).rejects.toThrowError(expectedError);
  });

  it('should throw DeviceDoesNotExist Exception if device can not be found by given id', async () => {
    const id = faker.datatype.uuid();

    mockDeviceRepo.findById.mockResolvedValue(null);

    const expectedError = new DeviceException({
      name: 'DEVICE_NOT_FOUND',
      cause: new Error('Device does not exist'),
      message: `The device associated with the id ${id} does not exist`,
    });

    await expect(getDeviceById.execute(id)).rejects.toThrowError(expectedError);
  });

  it('should return existing device if device repo successfully finds device by id', async () => {
    const id = faker.datatype.uuid();
    const mockDevice = createMockDevice({ id });

    mockDeviceRepo.findById.mockResolvedValue(mockDevice);

    await expect(getDeviceById.execute(id)).resolves.toEqual(mockDevice);
  });
});
