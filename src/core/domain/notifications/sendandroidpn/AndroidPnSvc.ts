export default interface AndroidPnSvc {
  pushNotification(e: unknown): Promise<void>;
}
