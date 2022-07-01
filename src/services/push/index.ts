import * as admin from 'firebase-admin';
import { projectId } from '@config';

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId: projectId,
});

export default admin;
