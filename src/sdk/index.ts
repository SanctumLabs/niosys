import * as admin from 'firebase-admin';
import { dbname } from '@config';

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  databaseURL: `https://${dbname}.firebaseio.com`,
});

export default admin;
