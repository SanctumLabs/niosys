export default {
    host: process.env.QUEUE_HOST || 'localhost',
    port: process.env.QUEUE_PORT || 5672,
    user: process.env.QUEUE_USER || 'niosysUser' ,
    password: process.env.QUEUE_PASSWORD || 'niosysPassword',
    queues: {
      email: { 
        name: process.env.QUEUE_EMAIL || 'email-queue' ,
        dlx: process.env.QUEUE_EMAIL_DLX || 'email-queue-dlx',
        retryQueue: process.env.QUEUE_EMAIL_RETRY || 'email-queue-retry',
        dltQueue: process.env.QUEUE_EMAIL_DLT || 'email-queue-dlt',        
      },
      sms: {
        name: process.env.QUEUE_SMS || 'sms-queue',
        dlx: process.env.QUEUE_SMS_DLX || 'sms-queue-dlx',
        retryQueue: process.env.QUEUE_SMS_RETRY || 'sms-queue-retry',
        dltQueue: process.env.QUEUE_SMS_DLT || 'sms-queue-dlt',
      },
      pn: { 
        name: process.env.QUEUE_PN || 'pn-queue', 
        dlx: process.env.QUEUE_PN_DLX || 'pn-queue-dlx',
        retryQueue: process.env.QUEUE_PN_RETRY || 'pn-queue-retry',
        dltQueue: process.env.QUEUE_PN_DLT || 'pn-queue-dlt',
      },
    }
  };
  