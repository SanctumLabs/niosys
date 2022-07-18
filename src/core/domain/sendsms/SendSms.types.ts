import { AppError } from "@core/AppError";
import { Either } from "@utils/monad/Either";
import Result from "@utils/monad/Result";
import { SendSmsErrors } from "./SendSmsErrors";

export type SendSmsRequest = {
    sender: string;
    recipients: string[];
    message: string;
}

export type SendSmsResponse = Either<
    SendSmsErrors.InvalidPhoneNumber |
    SendSmsErrors.InvalidMessage |
    AppError.UnexpectedError |
    Result<any>,
    Result<void>
>