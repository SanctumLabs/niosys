import BaseDocumentEntity from '../../BaseDocumentEntity';

type BaseNotificationDocumentEntity = {
  id: string;
  status: 'delivered' | 'failed' | 'pending' | 'received';
} & Omit<BaseDocumentEntity, "_id">

export default BaseNotificationDocumentEntity;
