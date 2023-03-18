export default interface EmailSvc {
  sendEmail(e: EmailRequestParam): Promise<void>;
}
