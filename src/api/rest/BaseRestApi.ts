import * as express from 'express'
import { JsonContent, HttpResponseMessage, BaseHttpController } from "inversify-express-utils";
import logger from '@logger';

export default abstract class BaseRestApi extends BaseHttpController {
  // or even private
  protected req: express.Request;
  protected res: express.Response;

  public static jsonResponse (res: express.Response, code: number, message: string) {
    return res.status(code).json({ message })
  }

  public success<T> (res: express.Response, dto?: T) {
    if (dto) {
      return this.ok(dto);
    } else {
      return this.ok();
    }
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

  public conflict_ (message?: string): HttpResponseMessage {
    const response = new HttpResponseMessage(409)
    const content = new JsonContent({ message })
    response.content = content
    return response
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