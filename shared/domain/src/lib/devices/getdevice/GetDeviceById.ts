import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import DeviceException from '../exceptions';
import DeviceRepository from '../DeviceRepository';
import UseCase from '../../UseCase';
import { UserDevice } from '../../entities';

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
        throw new DeviceException({
          name: 'DEVICE_NOT_FOUND',
          cause: new Error('Device does not exist'),
          message: `The device associated with the id ${id} does not exist`,
        });
      }

      return device;
    } catch (error) {
      logger.error(`Encountered errors in fetching device by id ${id}`, error);
      throw new DeviceException({
        name: 'UNKNOWN_EXCEPTION',
        cause: error as Error,
        message: (error as Error).message,
      });
    }
  }
}
