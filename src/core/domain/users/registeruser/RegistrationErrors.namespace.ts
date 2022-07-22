import UseCaseException from "@core/usecase/exceptions";
import UseCaseError from "@core/usecase/UseCaseError"
import Result from "@utils/monad/Result"

export namespace RegistrationErrors {

    export class EmailAlreadyExistsError extends Result<UseCaseError> {    
      constructor (email: string) {
        super(false, {
          message: `The email ${email} associated for this account already exists`
        } as UseCaseError)
      }
    }
  
    export class AccountAlreadyExists extends Result<UseCaseError> {
      constructor (email: string) {
        super(false, {
          message: `The account associated with the email ${email} already exists`
        } as UseCaseError)
      }
    }

    export class RegistrationException extends UseCaseException {
      constructor(public message: string = 'registration error') {
        super(message);
      }
    }    
  }
  