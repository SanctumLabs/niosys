import { NotFoundError } from '@infra/api/ApiError';
import { NextFunction, Request, Response } from 'express';

export default (req: Request, res: Response, next: NextFunction) => next(new NotFoundError());
