import BaseException from './BaseException';

export default abstract class UseCaseError<T extends string> extends BaseException<T> {}
