import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockDevice, createMockUser } from '@testUtils';
import logger from '@logger';
import UserRepositoryImpl from './UserRepositoryImpl';
import { createMockDeviceDatabaseEntity, createMockUserDatabaseEntity } from '../test/utils';
import DatabaseRepository from '../DatabaseRepository';
import UserModel from './User.model';
import { In } from 'typeorm';

describe('UserRepository', () => {
  const mockDatabaseRepo = mock<DatabaseRepository<UserModel>>();
  const userRepository = new UserRepositoryImpl(mockDatabaseRepo);

  beforeEach(() => {
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create a new user', () => {
    const mockUser = createMockUser({});
    const mockUserEntity = createMockUserDatabaseEntity({ ...mockUser });

    it('should throw error when there is a failure', async () => {
      mockDatabaseRepo.save.mockRejectedValue(new Error('Failed to persist user'));

      await expect(userRepository.create(mockUser)).rejects.toThrowError();

      expect(mockDatabaseRepo.save).toBeCalledTimes(1);
      mockDatabaseRepo.save.calledWith(mockUserEntity);
    });

    it('should successfully create user', async () => {
      mockDatabaseRepo.save.mockResolvedValue(mockUserEntity);

      await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

      expect(mockDatabaseRepo.save).toBeCalledTimes(1);
      mockDatabaseRepo.save.calledWith(mockUserEntity);
    });
  });

  describe('find user', () => {
    const uid = faker.datatype.uuid();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##')
    const mockEmails = [email, faker.internet.email()];
    const mockUser = createMockUser({ id: uid, emails: mockEmails, primaryEmail: email });
    const { firstName, middleName, lastName, phoneNumbers, createdOn, updatedOn, devices, emails: userEmails } =
      mockUser;

    const phones = phoneNumbers?.map(({ value, isPrimary }) => ({
      number: value,
      isPrimary,
    }));

    const emails = userEmails.map(({ value, isPrimary }) => ({
      isPrimary,
      address: value,
    }))

    const userDevices = devices.map(({ id, token, type, lastLoggedInAt, createdOn, updatedOn }) => ({
      deviceId: id,
      token,
      type,
      createdOn,
      updatedOn,
      lastLoggedInAt
    }));

    const mockUserEntity = createMockUserDatabaseEntity({
      uid,
      emails,
      firstName,
      middleName,
      lastName,
      phones,
      createdOn,
      updatedOn,
      devices: userDevices
    });

    describe('by Id', () => {
      it('should throw error if there is a failure retrieving user record', async () => {
        mockDatabaseRepo.findOne.mockRejectedValue(new Error('Failed to find user'));

        await expect(userRepository.findById(uid)).rejects.toThrowError();

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            uid,
          },
          relations: {
            devices: true,
            emails: true,
            phones: true,
          },
        });
      });

      it('should return null if user does not exist', async () => {
        mockDatabaseRepo.findOne.mockResolvedValue(null);

        await expect(userRepository.findById(uid)).resolves.toEqual(null);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            uid,
          },
          relations: {
            devices: true,
            emails: true,
            phones: true,
          },
        });
      });

      it('should return user if record exists', async () => {
        mockDatabaseRepo.findOne.mockResolvedValue(mockUserEntity);

        await expect(userRepository.findById(uid)).resolves.toEqual(mockUser);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            uid,
          },
          relations: {
            devices: true,
            emails: true,
            phones: true,
          },
        });
      });
    });

    describe('by email', () => {
      it('should throw error when there is a failure', async () => {
        mockDatabaseRepo.findOneBy.mockRejectedValue(new Error('Failed to find record'));

        await expect(userRepository.findByEmail(email)).rejects.toThrowError();

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            emails: {
              address: email,
            },
          },
          relations: {
            devices: true, 
            emails: true,
            phones: true, 
            preferences: true
          }
        });
      });

      it('should return null if record does not exist', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(null);

        await expect(userRepository.findByEmail(email)).resolves.toEqual(null);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            emails: {
              address: email,
            },
          },
          relations: {
            devices: true, 
            emails: true,
            phones: true, 
            preferences: true
          }
        });
      });

      it('should return user if record exists', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(mockUserEntity);

        await expect(userRepository.findByEmail(email)).resolves.toEqual(mockUser);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            emails: {
              address: email,
            },
          },
          relations: {
            devices: true, 
            emails: true,
            phones: true, 
            preferences: true
          }
        });
      });
    });

    describe('by phone', () => {
      it('should throw error when there is a failure', async () => {
        mockDatabaseRepo.findOneBy.mockRejectedValue(new Error('Failed to find record'));

        await expect(userRepository.findByPhone(phoneNumber)).rejects.toThrowError();

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            phones: {
              number: phoneNumber
            }
          },
          relations: {
            devices: true, 
            emails: true,
            phones: true,
          }        
        });
      });

      it('should return null if record does not exist', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(null);

        await expect(userRepository.findByPhone(phoneNumber)).resolves.toEqual(null);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            phones: {
              number: phoneNumber
            }
          },
          relations: {
            devices: true, 
            emails: true,
            phones: true,
          }
        });
      });

      it('should return user if record exists', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(mockUserEntity);

        await expect(userRepository.findByPhone(phoneNumber)).resolves.toEqual(mockUser);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            phones: {
              number: phoneNumber
            }
          },
          relations: {
            devices: true, 
            emails: true,
            phones: true,
          }
        });
      });
    })

    describe('if exists', () => {
      it('should throw error when there is a failure', async () => {
        mockDatabaseRepo.findOneBy.mockRejectedValue(new Error('Failed to find record'));

        await expect(userRepository.exists(mockUser)).rejects.toThrowError();

        expect(mockDatabaseRepo.findOneBy).toBeCalledTimes(1);

        mockDatabaseRepo.findOneBy.calledWith({
          uid
        });
      });

      it('should return null if record does not exist', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(null);

        await expect(userRepository.exists(mockUser)).resolves.toEqual(false);

        expect(mockDatabaseRepo.findOneBy).toBeCalledTimes(1);

        mockDatabaseRepo.findOneBy.calledWith({
          uid
        });
      });

      it('should return user if record exists', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(mockUserEntity);

        await expect(userRepository.exists(mockUser)).resolves.toEqual(true);

        expect(mockDatabaseRepo.findOneBy).toBeCalledTimes(1);

        mockDatabaseRepo.findOneBy.calledWith({
          uid
        });
      });
    })
  });

  describe('update user', () => {
    const uid = faker.datatype.uuid();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##')
    const mockEmails = [email, faker.internet.email()];
    const mockUser = createMockUser({ id: uid, emails: mockEmails, primaryEmail: email });
    const { firstName, middleName, lastName, phoneNumbers, createdOn, updatedOn, devices, emails: userEmails } =
      mockUser;

    const phones = phoneNumbers?.map(({ value, isPrimary }) => ({
      number: value,
      isPrimary,
    }));

    const emails = userEmails.map(({ value, isPrimary }) => ({
      isPrimary,
      address: value,
    }))

    const userDevices = devices.map(({ id, token, type, lastLoggedInAt, createdOn, updatedOn }) => ({
      deviceId: id,
      token,
      type,
      createdOn,
      updatedOn,
      lastLoggedInAt
    }));

    const mockUserEntity = createMockUserDatabaseEntity({
      uid,
      emails,
      firstName,
      middleName,
      lastName,
      phones,
      createdOn,
      updatedOn,
      devices: userDevices
    });

    it('should throw error when there is a failure fetching user', async () => {
      mockDatabaseRepo.findOne.mockRejectedValue(new Error('Failed to find record'));

      await expect(userRepository.update(mockUser)).rejects.toThrowError();

      expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          uid,
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        },
      })
    });

    it('should throw error if user does not exist', async () => {
      mockDatabaseRepo.findOne.mockResolvedValue(null);

      await expect(userRepository.update(mockUser)).rejects.toThrowError();

      expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          uid,
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        },
      })
    });

    it('should throw error if there is a failure updating user', async () => {
      mockDatabaseRepo.findOne.mockResolvedValue(mockUserEntity);
      mockDatabaseRepo.update.mockRejectedValue(new Error('Failed to update user'));

      await expect(userRepository.update(mockUser)).rejects.toThrowError();

      expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);
      expect(mockDatabaseRepo.update).toBeCalledTimes(1);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          uid,
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        },
      });
    });

    it('should perform successful update on user', async () => {
      mockDatabaseRepo.findOne.mockResolvedValue(mockUserEntity);
      mockDatabaseRepo.update.mockResolvedValue(
        { affected: 1, raw: {}, generatedMaps: [] }
      );

      await expect(userRepository.update(mockUser)).resolves.toEqual(mockUser);

      expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);
      expect(mockDatabaseRepo.update).toBeCalledTimes(1);

      mockDatabaseRepo.findOne.calledWith({
        where: {
          uid,
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        },
      });

      mockDatabaseRepo.update.calledWith(
        { uid },
        {
          ...mockUserEntity,
          firstName: mockUser.firstName,
          middleName: mockUser.middleName,
          lastName: mockUser.lastName, 
        }
      );
    });    
  })

  describe('delete/remove user', () => {
    const uid = faker.datatype.uuid();
    const email = faker.internet.email();
    const mockEmails = [email, faker.internet.email()];
    const mockUser = createMockUser({ id: uid, emails: mockEmails, primaryEmail: email });

    it('should throw error when there is a failure removing/deleting user', async () => {
      mockDatabaseRepo.delete.mockRejectedValue(new Error('Failed to delete record'))

      await expect(userRepository.delete(mockUser)).rejects.toThrowError()
      expect(mockDatabaseRepo.delete).toBeCalledTimes(1)

      mockDatabaseRepo.delete.calledWith({ uid })
    })

    it('should not throw error when there is a success in removing/deleting user', async () => {
      mockDatabaseRepo.delete.mockResolvedValue({affected: 1, raw: {}})

      await expect(userRepository.delete(mockUser)).resolves.toEqual(undefined)
      expect(mockDatabaseRepo.delete).toBeCalledTimes(1)

      mockDatabaseRepo.delete.calledWith({ uid })
    })
  })

});
