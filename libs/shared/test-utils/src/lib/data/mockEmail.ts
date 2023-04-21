import { faker } from '@faker-js/faker';
import {
  Email,
  EmailParticipant,
  EmailSubject,
  EmailMessage,
  EmailAttachment,
  DeliveryStatus,
} from '@domain';
import { UniqueEntityId } from '@entities';

export const createMockEmail = ({
  id = faker.datatype.uuid(),
  sender = {
    email: faker.internet.email(),
    name: faker.name.fullName(),
  },
  recipient = {
    email: faker.internet.email(),
    name: faker.name.fullName(),
  },
  subject = faker.lorem.sentence(),
  message = faker.lorem.sentence(),
  attachments = [
    {
      filename: faker.system.fileName(),
      content: faker.image.dataUri(),
      type: faker.system.mimeType(),
    },
  ],
  status = faker.helpers.arrayElement<DeliveryStatus>([
    DeliveryStatus.DELIVERED,
    DeliveryStatus.FAILED,
    DeliveryStatus.PENDING,
    DeliveryStatus.RECEIVED,
    DeliveryStatus.UNKNOWN,
  ]),
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  sender?: {
    email: string;
    name: string;
  };
  recipient?: {
    email: string;
    name: string;
  };
  subject?: string | undefined;
  message?: string | undefined;
  attachments?: {
    filename: string;
    content: string;
    type: string;
  }[];
  status?: DeliveryStatus;
  createdOn?: Date;
  updatedOn?: Date;
}): Email => {
  const emailId = new UniqueEntityId(id);
  const emailSender = sender
    ? EmailParticipant.create({ email: sender.email, name: sender.name })
    : undefined;
  const emailRecipient = EmailParticipant.create({ email: recipient.email, name: recipient.name });
  const emailSubject = EmailSubject.create(subject);
  const emailMessage = EmailMessage.create(message);
  const emailAttachments = attachments
    ? attachments.map(({ filename, content, type }) => {
        return EmailAttachment.create({
          filename,
          content,
          type,
        });
      })
    : [];

  return Email.create(
    {
      sender: emailSender,
      recipient: emailRecipient,
      subject: emailSubject,
      message: emailMessage,
      attachments: emailAttachments,
      status,
      createdOn,
      updatedOn,
    },
    emailId,
  );
};
