export default interface EmailSvc {
  sendEmail(e: unknown): Promise<void>;
}
