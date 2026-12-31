/**
 * How the consumer delivers each channel's messages.
 * - `log` (default): log the message instead of calling a provider. Needs no credentials, so it runs locally.
 * - `provider`: call the real provider: barua-pepe for email, ujumbe for SMS, Firebase Cloud Messaging for push.
 */
export type DeliveryMode = 'log' | 'provider';

const DeliveryMode = (name: string, value: string | undefined): DeliveryMode => {
  const mode = value || 'log';
  if (mode !== 'log' && mode !== 'provider') {
    throw new Error(`${name} must be "log" or "provider", got "${value}"`);
  }
  return mode;
};

export default {
  email: DeliveryMode('EMAIL_DELIVERY', process.env.EMAIL_DELIVERY),
  sms: DeliveryMode('SMS_DELIVERY', process.env.SMS_DELIVERY),
  push: DeliveryMode('PUSH_DELIVERY', process.env.PUSH_DELIVERY),
};
