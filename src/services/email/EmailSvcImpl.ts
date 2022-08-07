import { inject, injectable } from 'inversify';
import EmailSvc, { EmailRequestParam } from '@core/domain/notifications/sendemail/EmailSvc';
import RestClient from '@restClient';
import types from '@di/modules';
import logger from '@logger';
import config from '@config';
import { EmailRequestDto, EmailResponseDto } from './Email.dto';

const {
  email: { from: defaultEmail },
  services: {
    email: { url, user, password },
  },
} = config;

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

    const payload: EmailRequestDto = {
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
      const response = await this.restClient.post<EmailResponseDto>(url, payload, {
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
