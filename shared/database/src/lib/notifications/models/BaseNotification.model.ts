import { DeliveryStatus } from '@domain';
import BaseDocumentEntity from '../../BaseDocumentEntity';

type BaseNotificationDocumentEntity = {
  id: string;
  status: DeliveryStatus;
} & Omit<BaseDocumentEntity, "_id">

export default BaseNotificationDocumentEntity;
