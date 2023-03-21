import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import DeviceRepository from '../DeviceRepository';
import DeviceException from '../exceptions';
import UseCase from '../../UseCase';
import { UserDevice } from '../../entities';
import RegisterDeviceRequest from './RegisterDevice.request';

@injectable()
export default class RegisterDevice implements UseCase<RegisterDeviceRequest, Promise<UserDevice>> {
  private deviceRepo: DeviceRepository;

  constructor(@inject(types.DeviceRepository) deviceRepo: DeviceRepository) {
    this.deviceRepo = deviceRepo;
  }

  async execute(param: RegisterDeviceRequest): Promise<UserDevice> {
    const { token, type, lastLoggedInAt, userId } = param;

    const deviceOrError = UserDevice.create({ token, type, lastLoggedInAt, userId });

    if (deviceOrError.isFailure) {
      const defaultErrorMessage = 'encountered error in registering device';
      const err = deviceOrError.errorValue();
      logger.error(defaultErrorMessage, err);
      throw new DeviceException({
        cause: err,
        message: defaultErrorMessage,
        name: 'VALIDATION_EXCEPTION',
      });
    }

    try {
      const deviceValue = deviceOrError.getValue();

      if (!deviceValue) {
        throw new Error(`Could not get device Value`);
      }

      const deviceExists = await this.deviceRepo.exists(deviceValue);

      if (deviceExists) {
        throw new DeviceException({
          name: 'DEVICE_ALREADY_EXISTS_EXCEPTION',
          cause: new Error(`The device associated with the token ${token} already exists`),
          message: `The device associated with the token ${token} already exists`,
        });
      }

      const createdDevice = await this.deviceRepo.create(deviceValue);
      return createdDevice;
    } catch (error) {
      logger.error(`Encountered errors in device registration`, error);
      throw new DeviceException({
        cause: error as Error,
        name: 'DEVICE_REGISTRATION_EXCEPTION',
        message: `Encountered errors in device ${param.token} registration for user ${param.userId}`,
      });
    }
  }
}
