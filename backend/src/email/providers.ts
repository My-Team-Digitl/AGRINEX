import net from 'node:net';
import type { EmailConfig, EmailProviderName } from './config.ts';

export interface OutboundEmail {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendResult {
  provider: EmailProviderName;
  id: string | null;
}

const REQUEST_TIMEOUT_MS = 10_000;

export function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost')
  ) {
    return true;
  }
  if (net.isIP(lower)) {
    const parts = lower.split('.').map(Number);
    if (parts.length === 4) {
      const [a, b] = parts;
      if (a === 10) return true;
      if (a === 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
    }
    if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
      return true;
    }
  }
  return false;
}

export function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (isPrivateOrLocalHostname(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function readResponseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function describeApiError(provider: string, res: Response, data: unknown): Error {
  let detail = '';
  if (typeof data === 'string') {
    detail = data.slice(0, 300);
  } else if (data && typeof data === 'object') {
    const obj = data as Record<string, any>;
    const raw = obj.message ?? obj.error ?? obj.errors?.[0]?.message ?? '';
    detail = typeof raw === 'string' ? raw : raw ? JSON.stringify(raw) : '';
  }
  return new Error(
    `${provider} email API error (${res.status})${detail ? `: ${detail.slice(0, 300)}` : ''}`
  );
}

function formatFrom(config: EmailConfig): string {
  return config.fromName ? `${config.fromName} <${config.from}>` : config.from;
}

async function sendViaResend(config: EmailConfig, message: OutboundEmail): Promise<SendResult> {
  const res = await postJson(
    'https://api.resend.com/emails',
    { Authorization: `Bearer ${config.apiKey}` },
    {
      from: formatFrom(config),
      to: [message.toName ? `${message.toName} <${message.to}>` : message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(config.replyTo ? { reply_to: config.replyTo } : {}),
    }
  );
  const data = await readResponseBody(res);
  if (!res.ok) throw describeApiError('Resend', res, data);
  const id =
    data && typeof data === 'object' && typeof (data as Record<string, unknown>).id === 'string'
      ? ((data as Record<string, unknown>).id as string)
      : null;
  return { provider: 'resend', id };
}

async function sendViaBrevo(config: EmailConfig, message: OutboundEmail): Promise<SendResult> {
  const res = await postJson(
    'https://api.brevo.com/v3/smtp/email',
    { 'api-key': config.apiKey },
    {
      sender: { name: config.fromName, email: config.from },
      to: [{ email: message.to, ...(message.toName ? { name: message.toName } : {}) }],
      subject: message.subject,
      htmlContent: message.html,
      textContent: message.text,
      ...(config.replyTo ? { replyTo: { email: config.replyTo } } : {}),
    }
  );
  const data = await readResponseBody(res);
  if (!res.ok) throw describeApiError('Brevo', res, data);
  const id =
    data &&
    typeof data === 'object' &&
    typeof (data as Record<string, unknown>).messageId === 'string'
      ? ((data as Record<string, unknown>).messageId as string)
      : null;
  return { provider: 'brevo', id };
}

async function sendViaSendGrid(config: EmailConfig, message: OutboundEmail): Promise<SendResult> {
  const res = await postJson(
    'https://api.sendgrid.com/v3/mail/send',
    { Authorization: `Bearer ${config.apiKey}` },
    {
      personalizations: [
        {
          to: [{ email: message.to, ...(message.toName ? { name: message.toName } : {}) }],
        },
      ],
      from: { email: config.from, name: config.fromName },
      ...(config.replyTo ? { reply_to: { email: config.replyTo } } : {}),
      subject: message.subject,
      content: [
        { type: 'text/plain', value: message.text },
        { type: 'text/html', value: message.html },
      ],
    }
  );
  const data = await readResponseBody(res);
  if (!res.ok) throw describeApiError('SendGrid', res, data);
  return { provider: 'sendgrid', id: res.headers.get('x-message-id') };
}

async function sendViaWebhook(config: EmailConfig, message: OutboundEmail): Promise<SendResult> {
  if (!isSafeWebhookUrl(config.webhookUrl)) {
    throw new Error('EMAIL_WEBHOOK_URL must be a public HTTPS URL.');
  }
  const res = await postJson(config.webhookUrl, {}, {
    type: 'email_verification',
    to: message.to,
    toName: message.toName || '',
    from: config.from,
    fromName: config.fromName,
    replyTo: config.replyTo || undefined,
    subject: message.subject,
    html: message.html,
    text: message.text,
    sentAt: new Date().toISOString(),
  });
  const data = await readResponseBody(res);
  if (!res.ok) throw describeApiError('Webhook', res, data);
  return { provider: 'webhook', id: res.headers.get('x-message-id') };
}

export async function sendWithProvider(
  config: EmailConfig,
  message: OutboundEmail
): Promise<SendResult> {
  switch (config.provider) {
    case 'resend':
      return sendViaResend(config, message);
    case 'brevo':
      return sendViaBrevo(config, message);
    case 'sendgrid':
      return sendViaSendGrid(config, message);
    case 'webhook':
      return sendViaWebhook(config, message);
    case 'console':
    default:
      console.info(
        `[email:console] To: ${message.to}\n[email:console] Subject: ${message.subject}\n${message.text}\n`
      );
      return { provider: 'console', id: null };
  }
}
