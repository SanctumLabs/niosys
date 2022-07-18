import types from '@di/modules';
import { inject, injectable } from 'inversify';
import UseCase from '../usecase/UseCase';
import { SendSmsRequest, SendSmsResponse } from './SendSms.types'
import SmsSvc from './SmsSvc';

@injectable()
export default class SendSms implements UseCase<SendSmsRequest, Promise<SendSmsResponse>> {
    private smsSvc: SmsSvc;
    
    constructor(@inject(types.SmsSvc) emailSvc: SmsSvc) {
        this.smsSvc = this.smsSvc;
    }

    execute(request?: SendSmsRequest): Promise<SendSmsResponse> | Promise<Promise<SendSmsResponse>> {
        throw new Error('Method not implemented.');
    }
}
