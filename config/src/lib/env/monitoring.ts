export default {
    sentry: {
        enabled: process.env.SENTRY_ENABLED || false,
        dsn: process.env.SENTRY_DSN || '',
        enableHttpTracing: process.env.SENTRY_ENABLE_HTTP_TRACING || true,
        tracesSampleRate: process.env.SENTRY_TRACES_SAMPLE_RATE || 0.1,
        environment: process.env.SENTRY_ENVIRONMENT || 'development'
    }
}
