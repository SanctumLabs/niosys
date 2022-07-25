import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import logger from '@logger';
import { GetDeviceErrors } from './GetDeviceErrors.namespace';
import { UserDevice } from '../entities';
import DeviceRepository from '../DeviceRepository';

@injectable()
export default class GetDeviceById implements UseCase<string, Promise<UserDevice | null>> {
  private deviceRepo: DeviceRepository;

  constructor(@inject(types.DeviceRepository) deviceRepo: DeviceRepository) {
    this.deviceRepo = deviceRepo;
  }

  async execute(id: string): Promise<UserDevice> {
    try {
      const device = await this.deviceRepo.findById(id);

      if (!device) {
        throw new GetDeviceErrors.DeviceDoesNotExist(id);
      }

      return device;
    } catch (error) {
      logger.error(`Encountered errors in fetching device by id ${id}`, error);
      throw new GetDeviceErrors.GetDeviceException((error as Error).message);
    }
  }
}
