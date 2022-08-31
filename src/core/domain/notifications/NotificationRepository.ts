import Repository from '@core/adapters/Repository';
import Notification from './entities';

export default interface NotificationRepository extends Repository<Notification> {
  findAllByUser(e: string): Promise<Notification[]>;

  findById(e: string): Promise<Notification | null>;

  findAllByType(e: string): Promise<Notification[]>;

  create(e: Notification): Promise<Notification | null>;

  remove(e: Notification): Promise<void>;
}
