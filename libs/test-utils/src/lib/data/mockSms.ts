import { faker } from '@faker-js/faker';
import { Sms, SmsParticipant, SmsMessage, DeliveryStatus } from '@domain';
import { UniqueEntityId } from '@entities';

export const createMockSms = ({
  id = faker.datatype.uuid(),
  sender = faker.phone.number('+48 91 ### ## ##'),
  recipient = faker.phone.number('+48 91 ### ## ##'),
  message = faker.lorem.sentence(),
  createdOn = new Date(),
  updatedOn = new Date(),
  status = faker.helpers.arrayElement<DeliveryStatus>([
    DeliveryStatus.DELIVERED,
    DeliveryStatus.FAILED,
    DeliveryStatus.PENDING,
    DeliveryStatus.RECEIVED,
    DeliveryStatus.UNKNOWN,
  ]),
}: {
  id?: string;
  sender?: string;
  recipient?: string;
  message?: string | undefined;
  createdOn?: Date;
  updatedOn?: Date;
  status?: DeliveryStatus;
}): Sms => {
  const smsId = new UniqueEntityId(id);
  const smsSender = SmsParticipant.create(sender);
  const smsRecipient = SmsParticipant.create(recipient);
  const smsMessage = SmsMessage.create(message);

  return Sms.create(
    {
      sender: smsSender,
      recipient: smsRecipient,
      message: smsMessage,
      status,
      createdOn,
      updatedOn,
    },
    smsId,
  );
};
