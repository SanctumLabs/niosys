import { createLogger, transports, format } from 'winston';
import config from '@config';

const logLevel = config.env.environment === 'development' ? 'debug' : 'warn';

const logger = createLogger({
  transports: [
    new transports.Console({
      level: logLevel,
      format: format.combine(format.errors({ stack: true }), format.prettyPrint()),
      handleExceptions: true,
    }),
  ],
  exitOnError: false, // do not exit on handled exceptions
});

export default logger;