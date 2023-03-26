import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { UserDevice, UserRepository } from '@domain';
import { createMockDevice, createMockUser } from '@testUtils';
import { UserModel } from '../users/User.model';
import DeviceRepositoryImpl from "./DeviceRepositoryImpl";
import { DeviceModel } from './Device.model';
import { createMockDeviceDatabaseEntity, createMockUserDatabaseEntity } from '../test/utils'
import DeviceDatabaseRepository from './DeviceDatabaseRepo';

describe('DeviceRepository', () => {
    const mockUserRepo = mock<UserRepository>();
    const mockDatabaseRepo = mock<DeviceDatabaseRepository>();
    const deviceRepository = new DeviceRepositoryImpl(mockUserRepo, mockDatabaseRepo);

    afterEach(() => {
        jest.resetAllMocks()
    })

    describe('create new device', () => {
        it('should throw error when user does not exist', async () => {
            const token = faker.datatype.uuid();
            const userId = faker.datatype.uuid();

            mockUserRepo.findById.mockRejectedValue(new Error('failed to find user'))
            
            const mockDevice = createMockDevice({ token, userId })
            
            await expect(deviceRepository.create(mockDevice)).rejects.toThrowError()
        })
    
        it('should successfully', async () => {
            const token = faker.datatype.uuid();
            const userId = faker.datatype.uuid();
            
            const mockUser = createMockUser({ id: userId })
    
            mockUserRepo.findById.mockResolvedValue(mockUser)
      
            const mockDevice = createMockDevice({ token, userId })
            
            const mockUserEntity = createMockUserDatabaseEntity({ uid: userId, devices: [{...mockDevice }] })
            const mockDeviceEntity = createMockDeviceDatabaseEntity({ ...mockDevice, user: mockUserEntity })
    
            mockDatabaseRepo.save.mockResolvedValue(mockDeviceEntity)
            
            await expect(deviceRepository.create(mockDevice)).resolves.toEqual(mockDevice)
        })
    })

    describe('find device by ID', () => {
        const id = faker.datatype.uuid();
        const userId = faker.datatype.uuid();

        it('should throw error if there is a failure to retrieve device', async () => {
            mockDatabaseRepo.findOne.mockRejectedValue(new Error('Failed to retrieve device'))

            await expect(deviceRepository.findById(id)).rejects.toThrowError()
        })

        it('should return null if device does not exist', async () => {
            mockDatabaseRepo.findOne.mockResolvedValue(null)

            await expect(deviceRepository.findById(id)).resolves.toEqual(null);
        })

        it('should return device if device exists', async () => {
            const mockDevice = createMockDevice({ id, userId })
            const mockUserEntity = createMockUserDatabaseEntity({ uid: userId, devices: [{...mockDevice }] })

            const mockDeviceEntity = createMockDeviceDatabaseEntity({ 
                token: mockDevice.token,
                deviceId: id,
                type: mockDevice.type,
                lastLoggedInAt: mockDevice.lastLoggedInAt,
                createdOn:mockDevice.createdOn,
                updatedOn:mockDevice.updatedOn, 
                user: mockUserEntity
             })

            mockDatabaseRepo.findOne.mockResolvedValue(mockDeviceEntity)

            await expect(deviceRepository.findById(id)).resolves.toEqual(mockDevice);
        })
    })
})
