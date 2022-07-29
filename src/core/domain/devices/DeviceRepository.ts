/* eslint-disable no-unused-vars */
import Repository from '@core/adapters/Repository';
import { UserDevice } from './entities';

export default interface DeviceRepository extends Repository<UserDevice> {
  findById(id: string): Promise<UserDevice | null>;

  findAllByType(type: string): Promise<UserDevice[]>;

  findByToken(token: string): Promise<UserDevice | null>;

  create(device: UserDevice): Promise<UserDevice | null>;

  updateInfo(device: UserDevice): Promise<UserDevice>;

  remove(device: UserDevice): Promise<void>;
}
