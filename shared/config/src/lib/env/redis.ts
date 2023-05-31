export default {
    db: process.env.REDIS_DB || 0,
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    user: process.env.REDIS_USER || 'niosysUser' ,
    password: process.env.REDIS_PASSWORD || 'niosysPassword',
    useCluster: process.env.REDIS_USE_CLUSTER || true,
    nodes: [
      {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
      },
      {
        host: process.env.REDIS_HOST_ONE || 'localhost',
        port: process.env.REDIS_PORT_ONE || 6380,
      },
      {
        host: process.env.REDIS_HOST_TWO || 'localhost',
        port: process.env.REDIS_PORT_TWO || 6381,
      },
      {
        host: process.env.REDIS_HOST_THREE || 'localhost',
        port: process.env.REDIS_PORT_THREE || 6382,
      },
      {
        host: process.env.REDIS_HOST_FOUR || 'localhost',
        port: process.env.REDIS_PORT_FOUR || 6383,
      },
      {
        host: process.env.REDIS_HOST_FIVE || 'localhost',
        port: process.env.REDIS_PORT_FIVE || 6384,
      },
    ],
    logging: process.env.REDIS_LOGGING || false,
  };
  