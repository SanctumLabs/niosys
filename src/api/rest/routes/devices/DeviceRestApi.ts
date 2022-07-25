import { Response } from 'express';
import { inject } from 'inversify';
import {
  controller,
  httpGet,
  httpPost,
  requestBody,
  requestParam,
  response,
} from 'inversify-express-utils';
import types from '@di/modules';
import config from '@config';
import logger from '@logger';
import RegisterDevice from '@core/domain/devices/registerdevice';
import { GetDeviceById } from '@core/domain/devices/getdevice';
import { DeviceRegistrationRequestDto, deviceRegistrationRequestSchema } from './Device.dto';
import { schemaValidator } from '../../../utils/validator';
import BaseRestApi from '../../BaseRestApi';
import DeviceMapper from './Mapper';

const {
  app: { basePath },
} = config;

@controller(`${basePath}/devices`)
export default class DeviceRestApi extends BaseRestApi {
  private registerDeviceSvc: RegisterDevice;
  private getDeviceByIdSvc: GetDeviceById;

  constructor(
    @inject(types.RegisterDevice) registerDevice: RegisterDevice,
    @inject(types.GetDeviceById) getDeviceById: GetDeviceById,
  ) {
    super();
    this.registerDeviceSvc = registerDevice;
    this.getDeviceByIdSvc = getDeviceById;
  }

  @httpPost('/register')
  async registerDevice(
    @requestBody() payload: DeviceRegistrationRequestDto,
    @response() res: Response,
  ) {
    try {
      schemaValidator(deviceRegistrationRequestSchema, payload);
    } catch (error) {
      return this.badRequest((error as Error).message);
    }

    const { token, type, userId } = payload;

    try {
      const userDevice = await this.registerDeviceSvc.execute({
        token,
        type,
        userId,
        lastLoggedInAt: new Date(),
      });

      if (!userDevice) {
        return res.status(400).json({ error: 'Failed to register device' });
      }

      const response = DeviceMapper.toDto(userDevice);
      return res.status(200).json({ message: 'Successfully registered device', data: response });
    } catch (error) {
      logger.error(`Failed to register new device.`, error);
      return res.status(500).json({ error });
    }
  }

  @httpGet('/:id')
  async getDeviceById(@requestParam('id') id: string, @response() res: Response) {
    try {
      const device = await this.getDeviceByIdSvc.execute(id);

      if (!device) {
        return res.status(400).json({ error: 'Failed to get device' });
      }

      const response = DeviceMapper.toDto(device);
      return res.status(200).json({ data: response });
    } catch (error) {
      logger.error(`Failed to get user.`, error);
      return res.status(500).json({ error });
    }
  }
}
