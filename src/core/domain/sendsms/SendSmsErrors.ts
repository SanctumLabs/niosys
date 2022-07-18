import Result from "@utils/monad/Result"
import UseCaseError from "../usecase/UseCaseError"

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
  