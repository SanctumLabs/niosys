import Result from "@utils/monad/Result"
import UseCaseException from "../../usecase/exceptions";
import UseCaseError from "../../usecase/UseCaseError"

export class SendSmsException extends UseCaseException {
  constructor(public message: string = 'send sms error') {
    super(message);
  }
}

export namespace SendSmsErrors {

    export class InvalidPhoneNumber extends Result<UseCaseError> {    
      constructor (phoneNumber: string) {
        super(false, {
          message: `The phone number ${phoneNumber} is invalid`
        } as UseCaseError)
      }
    }
  
    export class InvalidMessage extends Result<UseCaseError> {    
      constructor (message: string) {
        super(false, {
          message: `The message ${message} is invalid`
        } as UseCaseError)
      }
    }
  }
  