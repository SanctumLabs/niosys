import Result from "@utils/monad/Result"
import UseCaseError from "../../usecase/UseCaseError"

export namespace SendNotificationErrors {

    export class InvalidDeviceToken extends Result<UseCaseError> {    
      constructor (deviceToken: string) {
        super(false, {
          message: `The device token ${deviceToken} is invalid`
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
  