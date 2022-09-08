export default {
    db: process.env.KVDB || 0,
    host: process.env.KVDB_HOST || 'localhost',
    port: process.env.KVDB_PORT || 6379,
    user: process.env.KVDB_USER || 'niosysUser' ,
    password: process.env.KVDB_PASSWORD || 'niosysPassword',
    logging: process.env.KVDB_LOGGING || false,
  };
  