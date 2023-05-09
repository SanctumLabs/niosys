export default {
    db: process.env.REDIS_DB || 0,
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    user: process.env.REDIS_USER || 'niosysUser' ,
    useCluster: process.env.REDIS_USE_CLUSTER || true,
    nodes: [
      {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
      },
      {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6380,
      },
      {
        host: process.env.REDIS_HOST_ONE || 'localhost',
        port: process.env.REDIS_PORT_ONE || 6381,
      },
      {
        host: process.env.REDIS_HOST_TWO || 'localhost',
        port: process.env.REDIS_PORT_TWO || 6382,
      },
      {
        host: process.env.REDIS_HOST_THREE || 'localhost',
        port: process.env.REDIS_PORT_THREE || 6383,
      },
      {
        host: process.env.REDIS_HOST_FOUR || 'localhost',
        port: process.env.REDIS_PORT_FOUR || 6384,
      }
    ],
    password: process.env.REDIS_PASSWORD || 'niosysPassword',
    logging: process.env.REDIS_LOGGING || false,
  };
  