import { Repository } from '@core';
import { Notification } from '../entities';

export default interface NotificationRepository extends Repository<Notification> {
  findAllByUser(e: string): Promise<Notification[]>;

  findById(e: string): Promise<Notification | null>;

  findAllByType(e: string): Promise<Notification[]>;

  remove(e: Notification): Promise<void>;
}
