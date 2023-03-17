import Repository from '@core/infra/Repository';
import { UserDevice } from '../../../../../libs/shared/domain/src/lib/entities';

export default interface DeviceRepository extends Repository<UserDevice> {
  findById(e: string): Promise<UserDevice | null>;

  findAllByType(e: string): Promise<UserDevice[]>;

  findByToken(e: string): Promise<UserDevice | null>;

  create(e: UserDevice): Promise<UserDevice>;

  updateInfo(e: UserDevice): Promise<UserDevice>;

  remove(e: UserDevice): Promise<void>;
}
