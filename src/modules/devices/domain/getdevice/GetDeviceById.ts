import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/domain/UseCase';
import logger from '@logger';
import DeviceException from '../exceptions';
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
        throw new DeviceException({
          name: 'DEVICE_NOT_FOUND',
          cause: 'Device does not exist',
          message: `The device associated with the id ${id} does not exist`,
        });
      }

      return device;
    } catch (error) {
      logger.error(`Encountered errors in fetching device by id ${id}`, error);
      throw new DeviceException({
        name: 'UNKNOWN_EXCEPTION',
        cause: error,
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        message: error.message,
      });
    }
  }
}
