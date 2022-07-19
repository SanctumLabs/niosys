import { inject, injectable } from 'inversify'
import EmailSvc from "@domain/sendemail/EmailSvc";
import { SendEmailRequest } from '@core/domain/sendemail/SendEmail.types';
import RestClient from '@restClient';
import types from '@di/modules';
import { EmailRequestDto, EmailResponseDto } from './Email.dto';
import logger from '@logger';

@injectable()
export default class EmailService implements EmailSvc {
    private restClient: RestClient

    constructor(@inject(types.RestClient) restClient: RestClient) {
        this.restClient = restClient
    }

    async sendEmail(request: SendEmailRequest): Promise<void> {
        const payload: EmailRequestDto = {
            from: request.from,
            to: request.to.map((recipient) => recipient),
            cc: request.cc ? request.cc.map((recipient) => recipient) : null,
            bcc: request.bcc ? request.bcc.map((recipient) => recipient) : null,
            subject: request.subject,
            message: request.message,
            attachments: request.attachments ? request.attachments.map((attachment) => attachment) : null,
        }

        try {
            await this.restClient.post<EmailResponseDto>('', payload)
            logger.info('Message successfully sent out')
        } catch (error) {
            logger.error("Failed to send out email", error)
            throw Error("Failed to send out email")
        }
    }
}
