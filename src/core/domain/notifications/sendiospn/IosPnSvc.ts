export default interface IOSPnSvc {
  pushNotification(e: unknown): Promise<void>;
}
