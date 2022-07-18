import { createLogger, transports, format } from 'winston';
import config from '@config';

const logLevel = config.env.environment === 'development' ? 'debug' : 'warn';

export default createLogger({
  transports: [
    new transports.Console({
      level: logLevel,
      format: format.combine(format.errors({ stack: true }), format.prettyPrint()),
      handleExceptions: true,
    }),
    new transports.Console({
      level: 'error',
      format: format.combine(format.errors({ stack: true }), format.prettyPrint()),
      handleExceptions: true,
    }),     
    new transports.Console({
      level: 'info',
      format: format.combine(format.errors({ stack: true }), format.prettyPrint()),
      handleExceptions: true,
    }),    
  ],
  exitOnError: false, // do not exit on handled exceptions
});
