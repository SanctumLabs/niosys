export default {
  url: process.env.MONGODB_URL || '',
  host: process.env.MONGODB_HOST || 'localhost',
  name: process.env.MONGODB_NAME || 'niosysdb',
  username: process.env.MONGODB_USERNAME || 'niosysUser',
  password: process.env.MONGODB_PASSWORD || 'niosysPassword',
  port: process.env.MONGODB_PORT || 27017,
  logging: process.env.MONGODB_LOGGING || false,
  directConnection: process.env.MONGODB_DIRECT_CONNECTION || true,
  writeConcern: process.env.MONGODB_WRITE_CONCERN || 'majority',
  readPreference: process.env.MONGODB_READ_PREFERENCE || 'primaryPreferred',
  authMechanism: process.env.MONGODB_AUTH_MECHANISM || 'DEFAULT',
}
