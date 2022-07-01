import Result from "../utils/monad/Result";
import UseCaseError from "./domain/usecase/UseCaseError";
import logger from "@logger";

export namespace AppError {
    export class UnexpectedError extends Result<UseCaseError> {
        public constructor (err: any) {
            super(false, {
                message: `An unexpected error occurred.`,
                error: err
            } as UseCaseError)
            logger.warn(`[AppError]: An unexpected error occurred`);
            logger.error(err);
        }
        
        public static create (err: any): UnexpectedError {
            return new UnexpectedError(err);
        }
    }
}
