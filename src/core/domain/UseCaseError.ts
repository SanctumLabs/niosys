import BaseException from '@utils/BaseException';

export default abstract class UseCaseError<T extends string> extends BaseException<T> {}
