import Result from "@utils/monad/Result"
import UseCaseError from "../usecase/UseCaseError"

export namespace SendEmailErrors {

  export class InvalidEmail extends Result<UseCaseError> {    
    constructor (email: string) {
      super(false, {
        message: `The email ${email} is invalid`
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
