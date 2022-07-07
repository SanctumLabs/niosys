export default interface NotificationSvc {
    sendNotification(message: string): Promise<void>;
}
