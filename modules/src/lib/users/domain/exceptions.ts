import UseCaseError from '@core/domain/UseCaseError';

type UserPrefsError =
  | 'USER_PREFERENCES_NOT_FOUND'
  | 'GET_USER_PREFS_EXCEPTION'
  | 'UNKNOWN_EXCEPTION'
  | 'VALIDATION_EXCEPTION';

export class UserPreferencesException extends UseCaseError<UserPrefsError> {}

type UserError =
  | 'ACCOUNT_DOES_NOT_EXIST'
  | 'GET_USER_EXCEPTION'
  | 'UNKNOWN_EXCEPTION'
  | 'USER_REGISTRATION_EXCEPTION'
  | 'USER_ALREADY_EXISTS_EXCEPTION'
  | 'VALIDATION_EXCEPTION';

export default class UserException extends UseCaseError<UserError> {}
