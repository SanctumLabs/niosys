export default {
  host: process.env.DOCDB_HOST || 'localhost',
  name: process.env.DOCDB_NAME || 'niosysdb',
  username: process.env.DOCDB_USERNAME || 'niosysUser',
  password: process.env.DOCDB_PASSWORD || 'niosysPassword',
  port: process.env.DOCDB_PORT || 27017,
  directConnection: process.env.DOCDB_DIRECT_CONNECTION || true,
  writeConcern: process.env.DOCDB_WRITE_CONCERN || 'majority',
  readPreference: process.env.DOCDB_READ_PREFERENCE || 'primaryPreferred',
  authMechanism: process.env.DOCDB_AUTH_MECHANISM || 'DEFAULT',
}
