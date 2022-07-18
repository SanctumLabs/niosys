import { AppError } from "@core/AppError";
import { Either } from "@utils/monad/Either";
import Result from "@utils/monad/Result";
import { SendNotificationErrors } from "./SendNotificationErrors";

export type SendNotificationRequest = {
    recipients: string[];
    message: string;
}

export type SendNotificationResponse = Either<
    SendNotificationErrors.InvalidDeviceToken |
    SendNotificationErrors.InvalidMessage |
    AppError.UnexpectedError |
    Result<any>,
    Result<void>
>
