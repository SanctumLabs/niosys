import { string } from "@hapi/joi";

/**
 * Email configuration Used when configuring delivery of emails. For example, setting a from delivery address.
 */
export default {
    from: process.env.EMAIL_FROM || 'notifications@niosys.com',
}