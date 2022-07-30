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
      androidPn: { 
        name: process.env.QUEUE_ANDROID_PN || 'android-pn-queue', 
        dlx: process.env.QUEUE_ANDROID_PN_DLX || 'android-pn-queue-dlx',
        retryQueue: process.env.QUEUE_ANDROID_PN_RETRY || 'android-pn-queue-retry',
        dltQueue: process.env.QUEUE_ANDROID_PN_DLT || 'android-pn-queue-dlt',        
      },
      iosPn: { 
        name: process.env.QUEUE_IOS_PN || 'ios-pn-queue',
        dlx: process.env.QUEUE_IOS_PN_DLX || 'ios-pn-queue-dlx',
        retryQueue: process.env.QUEUE_IOS_PN_RETRY || 'ios-pn-queue-retry',
        dltQueue: process.env.QUEUE_IOS_PN_DLT || 'ios-pn-queue-dlt',        
      }
    }
  };
  