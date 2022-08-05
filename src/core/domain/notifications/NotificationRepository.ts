import Repository from '@core/adapters/Repository';
import Notification from './entities';

export default interface NotificationRepository extends Repository<Notification> {
  findById(id: string): Promise<Notification | null>;

  findAllByType(type: string): Promise<Notification[]>;

  create(notification: Notification): Promise<Notification | null>;

  remove(notification: Notification): Promise<void>;
}
