export class AccountAlreadyExists extends Error {
  constructor(email: string) {
    super(`The account associated with the email ${email} already exists`);
  }
}

export class RegistrationException extends Error {
  constructor(public message: string = 'registration error') {
    super(message);
  }
}
