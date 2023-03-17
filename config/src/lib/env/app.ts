const version = process.env.VERSION || "1.0.0"

export default {
  version,
  serverName: process.env.SERVER_NAME || 'NioSys',
  basePath: process.env.BASE_PATH || `/api/v1/niosys`,
};
