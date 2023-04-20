import { faker } from '@faker-js/faker';
import { Sms, SmsParticipant, SmsMessage } from '@domain';
import { UniqueEntityId } from '@entities';

export const createMockSms = ({
  id = faker.datatype.uuid(),
  sender = faker.phone.number('+48 91 ### ## ##'),
  recipient = faker.phone.number('+48 91 ### ## ##'),
  message = faker.lorem.sentence(),
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  sender?: string;
  recipient?: string;
  message?: string | undefined;
  createdOn?: Date;
  updatedOn?: Date;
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
      createdOn,
      updatedOn,
    },
    smsId,
  );
};
