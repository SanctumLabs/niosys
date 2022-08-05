export default {
    email: {
        url: process.env.EMAIL_API_URL || 'http:localhost:5000/api/v1/baruapepe/sendmail',
        user: process.env.EMAIL_API_USER || 'barua-pepe-user',
        password: process.env.EMAIL_API_PASSWORD || 'barua-pepe-password',
    },
    sms: {
        url: process.env.SMS_API_URL || 'http:localhost:6000/api/v1/ujumbe/sendsms',
        user: process.env.SMS_API_USER || 'ujumbe',
        password: process.env.SMS_API_PASSWORD || 'ujumbe',
    },
}
