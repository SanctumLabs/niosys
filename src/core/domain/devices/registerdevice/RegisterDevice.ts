import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import { UserDevice } from '@core/domain/devices/entities';
import logger from '@logger';
import { DeviceAlreadyExists, DeviceRegistrationException } from './exceptions';
import { RegisterDeviceRequest } from './RegisterDevice.types';
import DeviceRepository from '../DeviceRepository';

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
      const err = deviceOrError.errorValue() || defaultErrorMessage;
      logger.error(defaultErrorMessage, err);
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      throw new DeviceRegistrationException(err);
    }

    try {
      const deviceValue = deviceOrError.getValue();

      if (!deviceValue) {
        throw new Error(`Could not get device Value`);
      }

      const deviceExists = await this.deviceRepo.exists(deviceValue);

      if (deviceExists) {
        throw new DeviceAlreadyExists(deviceValue.token);
      }

      const createdDevice = await this.deviceRepo.create(deviceValue);
      return createdDevice;
    } catch (error) {
      const err = error as Error | DeviceAlreadyExists | DeviceRegistrationException;
      logger.error(`Encountered errors in device registration`, err);
      throw new DeviceRegistrationException(err.message);
    }
  }
}
