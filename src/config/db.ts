export default {
  type: process.env.DB_TYPE || 'postgres',
  name: process.env.DB_NAME || 'aurigadb',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'aurigaUser' ,
  password: process.env.DB_PASSWORD || 'aurigaPassword',
};
