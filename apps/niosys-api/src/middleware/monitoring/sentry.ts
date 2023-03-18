import { Express } from 'express';
import * as Sentry from '@sentry/node';
import * as Tracing from '@sentry/tracing';
import config from '@envConfig';

const {
  monitoring: {
    sentry: { enabled, dsn, tracesSampleRate, enableHttpTracing },
  },
} = config;

const requestHandler = Sentry.Handlers.requestHandler();
const tracingHandler = Sentry.Handlers.tracingHandler();
const errorHandler = Sentry.Handlers.errorHandler({
  shouldHandleError(error) {
    // Capture all errors with status code of 400 and above
    if (error.status) {
      if (error.status >= 400) {
        return true;
      }
    }
    return false;
  },
});

export const configureSentry = (app: Express): void => {
  if (enabled) {
    Sentry.init({
      dsn,
      integrations: [
        new Sentry.Integrations.Http({ tracing: enableHttpTracing as boolean }),
        new Tracing.Integrations.Express({ app }),
      ],
      tracesSampleRate: tracesSampleRate as number,
    });

    app.use(requestHandler);
    app.use(tracingHandler);
    app.use(errorHandler);
  }
};
