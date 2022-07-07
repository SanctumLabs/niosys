import express, { Request, Response } from 'express';
import validator from '@utils/validators';
import notificationSdk from 'services/notification';
import logger from '@core/logger';
import schema from './schema';

const router = express.Router();

const notification_options = {
  priority: 'high',
  timeToLive: 60 * 60 * 24,
};

router.post('/v1/', validator(schema), async (request: Request, response: Response) => {
  try {
    const { device_tokens, message } = request.body;
    const { title, body } = message;

    const message_notification = {
      notification: {
        title,
        body,
      },
    };

    const notificationResult = await notificationSdk
      .messaging()
      .sendToDevice(device_tokens, message_notification, notification_options);

    logger.info(`Notification Result: ${JSON.stringify(notificationResult)}`);

    response.status(200).send({ message: 'Notification sent sucessfully' });
  } catch (error) {
    logger.error(`Failed to send notification to ${request.body.device_tokens}. Err: ${error}`);
    response.status(400).send({ message: 'Failed to send notification' });
  }
});

export default router;
