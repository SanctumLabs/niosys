import { captureException, captureMessage } from '@sentry/node';
import { CaptureContext } from '@sentry/types';

/**
 * Captured error
 * @param {} error Error
 * @param {CaptureContext} ctx captured context [Optional]
 * @returns event id of captured error
 */
export const captureError = (error: Error, ctx?: CaptureContext): string => {
  return captureException(error, ctx);
};

export { captureMessage };
