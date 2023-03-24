import { faker } from '@faker-js/faker';
import { Repository } from 'typeorm';
import DatabaseClient from '@dbClient';
import { mock, MockProxy, mockDeep, DeepMockProxy } from 'jest-mock-extended';
import { UserDevice } from '@domain';
import { createMockDevice } from '@testUtils';
import { UserModel } from '../users/User.model';
import DeviceRepositoryImpl from "./DeviceRepositoryImpl";
import { DeviceModel } from './Device.model';
import { createMockDeviceDatabaseEntity, createMockUserDatabaseEntity } from '../test/utils'

describe('DeviceRepository', () => {
    const mockRepo = mock<Repository<DeviceModel>>();
    const mockUserRepo = mock<Repository<UserModel>>();
    const mockDbClient: DeepMockProxy<DatabaseClient> = mockDeep<DatabaseClient>({
        repository: jest.fn()
    });
    const deviceRepository = new DeviceRepositoryImpl(mockDbClient);

    beforeEach(() => {
        jest.spyOn(mockDbClient, 'repository').mockImplementation((DeviceModel) => {
            return mockRepo
        })

        jest.spyOn(mockDbClient, 'repository').mockImplementation((UserModel) => {
            return mockUserRepo
        })
    })

    afterEach(() => {
        jest.resetAllMocks()
    })

    it('should successfully create a device entity', async () => {
        const token = faker.datatype.uuid();
        const userId = faker.datatype.uuid();
  
        const mockDevice = createMockDevice({ token, userId })
        
        const mockUserEntity = createMockUserDatabaseEntity({ uid: userId, devices: [{...mockDevice }] })
        const mockDeviceEntity = createMockDeviceDatabaseEntity({ ...mockDevice, user: mockUserEntity })

        mockRepo.save.mockResolvedValue(mockDeviceEntity)
        
        await expect(deviceRepository.create(mockDevice)).resolves.toEqual(mockDevice)
    })
})