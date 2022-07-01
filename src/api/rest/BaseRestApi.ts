import * as express from 'express'
import logger from '@logger';

export default abstract class BaseRestApi {
  // or even private
  protected req: express.Request;
  protected res: express.Response;

  public static jsonResponse (res: express.Response, code: number, message: string) {
    return res.status(code).json({ message })
  }

  public ok<T> (res: express.Response, dto?: T) {
    if (!!dto) {
      return res.status(200).json(dto);
    } else {
      return res.sendStatus(200);
    }
  }

  public created (res: express.Response) {
    return res.sendStatus(201);
  }

  public clientError (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 400, message ? message : 'Bad Request');
  }

  public unauthorized (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 401, message ? message : 'Unauthorized');
  }

  public paymentRequired (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 402, message ? message : 'Payment required');
  }

  public forbidden (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 403, message ? message : 'Forbidden');
  }

  public notFound (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 404, message ? message : 'Not found');
  }

  public conflict (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 409, message ? message : 'Conflict');
  }

  public tooMany (message?: string) {
    return BaseRestApi.jsonResponse(this.res, 429, message ? message : 'Too many requests');
  }

  public fail (error: Error | string) {
    logger.error(error);
    return this.res.status(500).json({
      message: error.toString()
    })
  }
}