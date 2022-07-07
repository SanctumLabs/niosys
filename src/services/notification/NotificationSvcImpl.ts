import * as admin from 'firebase-admin';
import { projectId } from '@config';
import NotificationSvc from "@domain/sendnotification/NotificationSvc";

export default class NotificationServiceImpl implements NotificationSvc {

    constructor() {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            projectId: projectId,
        });
    }

    sendNotification(message: string): Promise<void> {
        throw new Error("Method not implemented.");
    }
}
