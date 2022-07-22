import { AppError } from "@core/AppError";
import { Either } from "@utils/monad/Either";
import Result from "@utils/monad/Result";
import { RegistrationErrors } from "./RegistrationErrors.namespace";

export type UserDeviceRequest = {
    token: string;
    type: string;
}

export type RegisterUserRequest = {
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
    countryCode?: string;
    deviceTokens?: UserDeviceRequest[];
}

export type RegistrationResponse = Either<
    RegistrationErrors.EmailAlreadyExistsError |
    RegistrationErrors.AccountAlreadyExists |
    AppError.UnexpectedError |
    Result<any>,
    Result<void>
>
