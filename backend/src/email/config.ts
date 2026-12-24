export type EmailProviderName = 'resend' | 'brevo' | 'sendgrid' | 'webhook' | 'console';

export interface EmailConfig {
  provider: EmailProviderName;
  apiKey: string;
  from: string;
  fromName: string;
  replyTo: string;
  appUrl: string;
  webhookUrl: string;
  verificationTtlHours: number;
}

const EMAIL_PROVIDERS: EmailProviderName[] = [
  'resend',
  'brevo',
  'sendgrid',
  'webhook',
  'console',
];

function parseProvider(raw: string | undefined, webhookUrl: string): EmailProviderName {
  const value = (raw || '').trim().toLowerCase();
  if ((EMAIL_PROVIDERS as string[]).includes(value)) {
    return value as EmailProviderName;
  }
  return webhookUrl ? 'webhook' : 'console';
}

/**
 * Reads the email API settings from the environment on every call, so values
 * loaded from backend/.env after module imports are always picked up.
 */
export function getEmailConfig(): EmailConfig {
  const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || '').trim();
  const rawTtl = Number(process.env.EMAIL_VERIFICATION_TTL_HOURS);
  const verificationTtlHours =
    Number.isFinite(rawTtl) && rawTtl >= 1 && rawTtl <= 168 ? Math.round(rawTtl) : 24;
  const appUrl = (process.env.APP_URL || process.env.PUBLIC_APP_URL || 'http://localhost:5173')
    .trim()
    .replace(/\/+$/, '');

  return {
    provider: parseProvider(process.env.EMAIL_PROVIDER, webhookUrl),
    apiKey: (process.env.EMAIL_API_KEY || '').trim(),
    from: (process.env.EMAIL_FROM || 'no-reply@agrinex.ma').trim(),
    fromName: (process.env.EMAIL_FROM_NAME || 'AGRINEX').trim(),
    replyTo: (process.env.EMAIL_REPLY_TO || '').trim(),
    appUrl: appUrl || 'http://localhost:5173',
    webhookUrl,
    verificationTtlHours,
  };
}

export function isEmailProviderConfigured(config: EmailConfig = getEmailConfig()): boolean {
  if (config.provider === 'console') return true;
  if (config.provider === 'webhook') return Boolean(config.webhookUrl);
  return Boolean(config.apiKey && config.from);
}

export function getEmailSetupHint(config: EmailConfig = getEmailConfig()): string {
  if (config.provider === 'console') {
    return 'EMAIL_PROVIDER is set to "console" (no real emails are sent).';
  }
  if (config.provider === 'webhook') {
    return 'EMAIL_WEBHOOK_URL must be set to a public HTTPS URL.';
  }
  return `EMAIL_API_KEY (and EMAIL_FROM) must be set for provider "${config.provider}".`;
}
