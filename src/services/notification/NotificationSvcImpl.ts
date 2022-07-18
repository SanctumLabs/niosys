import { injectable } from 'inversify';
import * as admin from 'firebase-admin';
// import { projectId } from '@config';
import logger from '@logger';
import NotificationSvc from "@domain/sendnotification/NotificationSvc";
// import notificationSdk from 'services/notification';

@injectable()
export default class NotificationServiceImpl implements NotificationSvc {

    constructor() {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            // projectId: projectId,
        });
    }

    sendNotification(message: string): Promise<void> {
        throw new Error('Not implemented')
        // const notification_options = {
        //     priority: 'high',
        //     timeToLive: 60 * 60 * 24,
        //   };

        // try {
        //     const { device_tokens, message } = request.body;
        //     const { title, body } = message;
        
        //     const message_notification = {
        //       notification: {
        //         title,
        //         body,
        //       },
        //     };
        
        //     const notificationResult = await notificationSdk
        //       .messaging()
        //       .sendToDevice(device_tokens, message_notification, notification_options);
        
        //     logger.info(`Notification Result: ${JSON.stringify(notificationResult)}`);
        
        //     response.status(200).send({ message: 'Notification sent sucessfully' });
        // } catch (error) {
        //     logger.error(`Failed to send notification to ${request.body.device_tokens}. Err: ${error}`);
        //     response.status(400).send({ message: 'Failed to send notification' });
        // }
    }
}
