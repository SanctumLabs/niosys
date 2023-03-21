export default {
    db: process.env.REDIS_DB || 0,
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    user: process.env.REDIS_USER || 'niosysUser' ,
    password: process.env.REDIS_PASSWORD || 'niosysPassword',
    logging: process.env.REDIS_LOGGING || false,
  };
  