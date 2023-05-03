export default {
    enabled: process.env.RABBITMQ_ENABLED || false,
    host: process.env.RABBITMQ_QUEUE_HOST || 'localhost',
    port: process.env.RABBITMQ_QUEUE_PORT || 5672,
    user: process.env.RABBITMQ_QUEUE_USER || 'guest' ,
    password: process.env.RABBITMQ_QUEUE_PASSWORD || 'guest',
    queues: {
      email: { 
        name: process.env.RABBITMQ_QUEUE_EMAIL || 'email-queue' ,
        dlx: process.env.RABBITMQ_QUEUE_EMAIL_DLX || 'email-queue-dlx',
        retryQueue: process.env.RABBITMQ_QUEUE_EMAIL_RETRY || 'email-queue-retry',
        dltQueue: process.env.RABBITMQ_QUEUE_EMAIL_DLT || 'email-queue-dlt',        
      },
      sms: {
        name: process.env.RABBITMQ_QUEUE_SMS || 'sms-queue',
        dlx: process.env.RABBITMQ_QUEUE_SMS_DLX || 'sms-queue-dlx',
        retryQueue: process.env.RABBITMQ_QUEUE_SMS_RETRY || 'sms-queue-retry',
        dltQueue: process.env.RABBITMQ_QUEUE_SMS_DLT || 'sms-queue-dlt',
      },
      pn: { 
        name: process.env.RABBITMQ_QUEUE_PN || 'pn-queue', 
        dlx: process.env.RABBITMQ_QUEUE_PN_DLX || 'pn-queue-dlx',
        retryQueue: process.env.RABBITMQ_QUEUE_PN_RETRY || 'pn-queue-retry',
        dltQueue: process.env.RABBITMQ_QUEUE_PN_DLT || 'pn-queue-dlt',
      },
    }
  };
  