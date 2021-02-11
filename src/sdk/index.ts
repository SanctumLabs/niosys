import * as admin from 'firebase-admin';
import { dbname } from '@config';

// eslint-disable-next-line @typescript-eslint/no-var-requires
// const serviceAccount = require('../../keys/garihub-service-account.json');

admin.initializeApp({
  // credential: admin.credential.cert(serviceAccount),
  credential: admin.credential.applicationDefault(),
  databaseURL: `https://${dbname}.firebaseio.com`,
});

export default admin;
