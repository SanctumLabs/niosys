export default interface EmailSvc {
    sendEmail(toEmail: string, fromEmail: string, subject: string, message: string): Promise<void>
}
