export default {
    db: process.env.CACHE_DB || 0,
    host: process.env.CACHE_HOST || 'localhost',
    port: process.env.CACHE_PORT || 6379,
    user: process.env.CACHE_USER || 'niosysUser' ,
    password: process.env.CACHE_PASSWORD || 'niosysPassword',
    logging: process.env.CACHE_LOGGING || false,
  };
  