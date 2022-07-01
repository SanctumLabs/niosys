import { AppError } from "../../AppError";
import { Either } from "@utils/monad/Either";
import Result from "@utils/monad/Result";
import { SendEmailErrors } from "./SendEmailErrors";

export interface SendEmailRequest {
    subject: string;
    from: string;
    to: string;
    message: string;
    attachments?: string[];
}

export type SendEmailResponse = Either<
    SendEmailErrors.InvalidEmail |
    SendEmailErrors.InvalidMessage |
    AppError.UnexpectedError |
    Result<any>,
    Result<void>
>
