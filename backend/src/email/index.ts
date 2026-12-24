import {
  getEmailConfig,
  getEmailSetupHint,
  isEmailProviderConfigured,
  type EmailConfig,
  type EmailProviderName,
} from './config.ts';
import { sendWithProvider } from './providers.ts';
import {
  normalizeEmailLanguage,
  renderVerificationEmail,
  type EmailLanguage,
} from './templates.ts';

export {
  getEmailConfig,
  isEmailProviderConfigured,
  type EmailConfig,
  type EmailProviderName,
} from './config.ts';
export { isSafeWebhookUrl } from './providers.ts';
export {
  normalizeEmailLanguage,
  renderVerificationEmail,
  type EmailLanguage,
  type RenderedEmail,
} from './templates.ts';

export interface EmailDeliveryResult {
  delivered: boolean;
  provider: EmailProviderName;
  messageId: string | null;
  expiresAt: string;
  /** Only populated outside production when EMAIL_PROVIDER=console, for local testing. */
  devUrl?: string;
  error?: string;
}

export function buildVerificationUrl(token: string, config: EmailConfig = getEmailConfig()): string {
  const separator = config.appUrl.includes('?') ? '&' : '?';
  return `${config.appUrl}${separator}verify-email=${encodeURIComponent(token)}`;
}

export async function sendVerificationEmail(params: {
  to: string;
  name: string;
  token: string;
  lang: EmailLanguage;
  expiresAt: Date;
}): Promise<EmailDeliveryResult> {
  const config = getEmailConfig();
  const url = buildVerificationUrl(params.token, config);
  const rendered = renderVerificationEmail({
    name: params.name,
    url,
    expiresInHours: config.verificationTtlHours,
    lang: params.lang,
  });
  const isDevConsole = config.provider === 'console' && process.env.NODE_ENV !== 'production';
  const devUrl = isDevConsole ? url : undefined;
  const expiresAt = params.expiresAt.toISOString();

  if (!isEmailProviderConfigured(config)) {
    console.warn(
      `[email] ${getEmailSetupHint(config)} Verification URL for ${params.to}: ${url}`
    );
    return {
      delivered: false,
      provider: config.provider,
      messageId: null,
      expiresAt,
      devUrl,
      error: 'Email provider not configured',
    };
  }

  try {
    const result = await sendWithProvider(config, {
      to: params.to,
      toName: params.name,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    });
    if (config.provider === 'console') {
      return {
        delivered: false,
        provider: 'console',
        messageId: null,
        expiresAt,
        devUrl,
        error: 'Console provider does not deliver real emails',
      };
    }
    return {
      delivered: true,
      provider: result.provider,
      messageId: result.id,
      expiresAt,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown email error';
    console.error(`[email] Failed to send verification email to ${params.to}: ${message}`);
    return {
      delivered: false,
      provider: config.provider,
      messageId: null,
      expiresAt,
      devUrl,
      error: message,
    };
  }
}
