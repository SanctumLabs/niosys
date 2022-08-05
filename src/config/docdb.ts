export default {
  host: process.env.DOCDB_HOST || 'localhost',
  name: process.env.DOCDB_NAME || 'niosysdb',
  username: process.env.DOCDB_USERNAME || 'niosysUser',
  password: process.env.DOCDB_PASSWORD || 'niosysPassword',
  port: process.env.DOCDB_PORT || 27017,
}
