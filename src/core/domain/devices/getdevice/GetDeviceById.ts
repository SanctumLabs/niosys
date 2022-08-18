import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import logger from '@logger';
import { DeviceDoesNotExist, GetDeviceException } from './exceptions';
import { UserDevice } from '../entities';
import DeviceRepository from '../DeviceRepository';

@injectable()
export default class GetDeviceById implements UseCase<string, Promise<UserDevice>> {
  private deviceRepo: DeviceRepository;

  constructor(@inject(types.DeviceRepository) deviceRepo: DeviceRepository) {
    this.deviceRepo = deviceRepo;
  }

  async execute(id: string): Promise<UserDevice> {
    try {
      const device = await this.deviceRepo.findById(id);

      if (!device) {
        throw new DeviceDoesNotExist(id);
      }

      return device;
    } catch (error) {
      const err = error as Error | DeviceDoesNotExist;
      logger.error(`Encountered errors in fetching device by id ${id}`, err);
      throw new GetDeviceException(err.message);
    }
  }
}
