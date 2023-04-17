import BaseDocumentEntity from '../BaseDocumentEntity';

type BasePreferenceDocumentEntity = {
  enabled: boolean;
  notificationType: string;
} & Omit<BaseDocumentEntity, "_id">

export default BasePreferenceDocumentEntity;
