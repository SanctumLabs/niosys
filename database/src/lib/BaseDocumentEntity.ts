import { ObjectId } from "mongodb"

type BaseDocumentEntity = {
  _id?: ObjectId;
  createdOn: Date;
  updatedOn: Date;
}

export default BaseDocumentEntity;
