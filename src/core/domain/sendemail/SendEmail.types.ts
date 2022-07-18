import { AppError } from "../../AppError";
import { Either } from "@utils/monad/Either";
import Result from "@utils/monad/Result";
import { SendEmailErrors } from "./SendEmailErrors";

type EmailParticipant = {
    email: string;
    name?: string
}

type EmailAttachment = {
    filename: string;
    content: string;
}

export type SendEmailRequest = {
    from: EmailParticipant;
    to: EmailParticipant[];
    cc?: EmailParticipant[] | null | undefined;
    bcc?: EmailParticipant[] | null | undefined;
    subject: string;
    message: string;
    attachments?: EmailAttachment[] | null | undefined;
}

export type SendEmailResponse = Either<
    SendEmailErrors.InvalidEmail |
    SendEmailErrors.InvalidMessage |
    AppError.UnexpectedError |
    Result<any>,
    Result<void>
>
