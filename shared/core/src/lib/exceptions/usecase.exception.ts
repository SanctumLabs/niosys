import BaseException from './base.exception';

export default abstract class UseCaseError<T extends string> extends BaseException<T> {}
