import types from '@di/modules';
import { inject, injectable } from 'inversify';
import UseCase from '../../usecase/UseCase';
import { SendNotificationRequest, SendNotificationResponse } from './SendNotification.types';
import NotificationSvc from './NotificationSvc';

@injectable()
export default class SendNotification implements UseCase<SendNotificationRequest, Promise<SendNotificationResponse>> {
    private notificationSvc: NotificationSvc;
    
    constructor(@inject(types.NotificationSvc) notificationSvc: NotificationSvc) {
        this.notificationSvc = notificationSvc;
    }
    
    execute(request?: SendNotificationRequest): Promise<SendNotificationResponse> | Promise<Promise<SendNotificationResponse>> {
        throw new Error('Method not implemented.');
    }
}
