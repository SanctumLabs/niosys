import { inject, injectable } from 'inversify';
import { RestClient } from '@restClient';
import types from '@di/modules';
import logger from '@logger';
import env from '@envConfig';
import { EmailSvc } from '@core';
import { EmailRequestParam } from './EmailSvc.dto';

const {
  email: { from: defaultEmail },
  services: {
    email: { url, user, password },
  },
} = env;

@injectable()
export default class EmailService implements EmailSvc {
  private restClient: RestClient;

  constructor(@inject(types.RestClient) restClient: RestClient) {
    this.restClient = restClient;
  }

  async sendEmail(request: EmailRequestParam): Promise<void> {
    const { from, email, subject, message, attachments, name } = request;
    const { email: emailSenderAddress, name: senderName = 'Notifications' } = from || {
      email: defaultEmail,
      name: 'Notifications',
    };

    const emailSender = { email: emailSenderAddress, name: senderName };

    const payload = {
      from: emailSender,
      to: [
        {
          email,
          name,
        },
      ],
      subject,
      message,
      attachments: attachments ? attachments.map((attachment) => attachment) : undefined,
    };

    try {
      const response = await this.restClient.post(url, payload, {
        auth: {
          username: user,
          password,
        },
      });
      logger.info('Message successfully sent out', response);
      return;
    } catch (error) {
      logger.error('Failed to send out email', error);
      throw Error('Failed to send out email');
    }
  }
}
