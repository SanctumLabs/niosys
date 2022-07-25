import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import { UserDevice } from '@core/domain/devices/entities';
import logger from '@logger';
import { RegisterDeviceErrors } from './RegisterDeviceErrors.namespace';
import { RegisterDeviceRequest } from './RegisterDevice.types';
import DeviceRepository from '../DeviceRepository';

@injectable()
export default class RegisterDevice implements UseCase<RegisterDeviceRequest, Promise<UserDevice | null>> {
  private deviceRepo: DeviceRepository;

  constructor(@inject(types.DeviceRepository) deviceRepo: DeviceRepository) {
    this.deviceRepo = deviceRepo;
  }

  async execute(param: RegisterDeviceRequest): Promise<UserDevice | null> {
    const { token, type, lastLoggedInAt, userId } = param;

    const deviceOrError = UserDevice.create({ token, type, lastLoggedInAt, userId });

    if (deviceOrError.isFailure) {
      logger.error(`Encountered errors in registering device ${deviceOrError}`, deviceOrError);
      throw new RegisterDeviceErrors.RegistrationException();
    }

    try {
      const deviceValue = deviceOrError.getValue()!;

      const deviceExists = await this.deviceRepo.exists(deviceValue);

      if (deviceExists) {
        throw new RegisterDeviceErrors.DeviceAlreadyExists(deviceValue.token);
      }

      const createdDevice = await this.deviceRepo.create(deviceValue);
      return createdDevice;
    } catch (error) {
      logger.error(`Encountered errors in device registration`, error);
      throw new RegisterDeviceErrors.RegistrationException((error as Error).message);
    }
  }
}
