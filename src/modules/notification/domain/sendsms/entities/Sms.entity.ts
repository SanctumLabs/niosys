import Result from '@core/utils/monad/Result';
import Entity from '@core/domain/entities/Entity';
import SmsParticipant from './SmsParticipant';
import SmsMessage from './SmsMessage';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';

type SmsProps = {
  phone: SmsParticipant;
  message: SmsMessage;
};

export default class Sms extends Entity<SmsProps> {
  private constructor(props: SmsProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: SmsProps): Result<Sms> {
    const { phone, message } = props;
    return Result.ok<Sms>(new Sms({ phone, message }));
  }

  get number(): string {
    return this.entity.phone.number;
  }

  get message(): string {
    return this.entity.message.value;
  }
}
