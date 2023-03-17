export default {
  type: process.env.DB_TYPE || 'postgres',
  name: process.env.DB_NAME || 'niosysdb',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'niosysUser' ,
  password: process.env.DB_PASSWORD || 'niosysPassword',
  logging: process.env.DB_LOGGING || false,
};
