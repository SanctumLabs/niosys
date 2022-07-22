const path = require('path');
const nodeExternals = require('webpack-node-externals');
const WebpackShellPlugin = require('webpack-shell-plugin');

const { NODE_ENV = 'production' } = process.env;

module.exports = {
  entry: './src/app.ts',
  mode: NODE_ENV,
  target: 'node',
  watch: NODE_ENV === 'development',
  externals: [nodeExternals()],
  output: {
    path: path.resolve(__dirname, 'build'),
    filename: 'server.js',
  },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {
      '@app': path.resolve('src/app.ts'),
      "@infra": path.resolve('src/infra/'),
      '@di': path.resolve('src/infra/di/'),
      '@middleware': path.resolve('src/infra/middleware'),
      '@server': path.resolve('src/infra/server/index.ts'),
      '@logger': path.resolve('src/infra/logger/index.ts'),
      '@restClient': path.resolve('src/infra/api/RestClient.ts'),
      '@dbClient': path.resolve('src/infra/db/index.ts'),
      '@config': path.resolve('src/config/index.ts'),
      '@dbConfig': path.resolve('src/config/db.ts'),
      '@envConfig': path.resolve('src/config/env.ts'),
      '@api': path.resolve('src/api/'),
      '@restapi': path.resolve('src/api/rest/routes/'),
      '@core': path.resolve('src/core/'),
      '@domain': path.resolve('src/core/domain/'),
      '@userRepository': path.resolve('src/core/domain/users/UserRepository.ts'),
      '@deviceRepository': path.resolve('src/core/domain/devices/DeviceRepository.ts'),
      '@entities': path.resolve('src/core/entities/'),
      '@database': path.resolve('src/database/'),
      '@core': path.resolve('src/core/'),
      '@services': path.resolve('src/services/index.ts'),
      '@emailSvc': path.resolve('src/services/email/index.ts'),
      '@smsSvc': path.resolve('src/services/sms/index.ts'),
      '@notificationSvc': path.resolve('src/services/notification/index.ts'),
      '@utils': path.resolve('src/utils/'),
    },
  },
  plugins:
    NODE_ENV === 'production'
      ? []
      : [
          // new WebpackShellPlugin({
          //   onBuildEnd: ['yarn watch'],
          // }),
        ],
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: ['ts-loader'],
      },
    ],
  },
};
