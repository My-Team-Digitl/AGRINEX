export type EmailLanguage = 'fr' | 'en' | 'ar';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function normalizeEmailLanguage(value: unknown): EmailLanguage {
  return value === 'en' || value === 'ar' ? value : 'fr';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const COPY: Record<
  EmailLanguage,
  {
    dir: 'ltr' | 'rtl';
    subject: string;
    preheader: string;
    greeting: (name: string) => string;
    intro: (hours: number) => string;
    button: string;
    fallback: string;
    ignore: string;
    footer: string;
  }
> = {
  fr: {
    dir: 'ltr',
    subject: 'Vérifiez votre adresse email — AGRINEX',
    preheader: 'Confirmez votre adresse email pour activer votre espace membre AGRINEX.',
    greeting: (name) => `Bonjour ${name},`,
    intro: (hours) =>
      `Merci pour votre inscription sur AGRINEX. Cliquez sur le bouton ci-dessous pour vérifier votre adresse email. Ce lien est valable pendant ${hours} heure${hours > 1 ? 's' : ''}.`,
    button: 'Vérifier mon adresse email',
    fallback: 'Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :',
    ignore:
      "Si vous n'êtes pas à l'origine de cette inscription, vous pouvez ignorer cet email en toute sécurité.",
    footer: 'AGRINEX · Plateforme agricole & investissement — Biougra, Chtouka-Aït Baha, Maroc',
  },
  en: {
    dir: 'ltr',
    subject: 'Verify your email address — AGRINEX',
    preheader: 'Confirm your email address to activate your AGRINEX member space.',
    greeting: (name) => `Hello ${name},`,
    intro: (hours) =>
      `Thank you for signing up on AGRINEX. Click the button below to verify your email address. This link is valid for ${hours} hour${hours > 1 ? 's' : ''}.`,
    button: 'Verify my email address',
    fallback: "If the button does not work, copy and paste this link into your browser:",
    ignore:
      'If you did not create this account, you can safely ignore this email.',
    footer: 'AGRINEX · Agriculture & Investment Platform — Biougra, Chtouka-Aït Baha, Morocco',
  },
  ar: {
    dir: 'rtl',
    subject: 'تحقق من بريدك الإلكتروني — AGRINEX',
    preheader: 'أكد بريدك الإلكتروني لتفعيل مساحة العضو الخاصة بك في AGRINEX.',
    greeting: (name) => `مرحباً ${name}،`,
    intro: (hours) =>
      `شكراً لتسجيلك في AGRINEX. اضغط على الزر أدناه للتحقق من بريدك الإلكتروني. هذا الرابط صالح لمدة ${hours} ساعة.`,
    button: 'التحقق من بريدي الإلكتروني',
    fallback: 'إذا لم يعمل الزر، انسخ هذا الرابط والصقه في متصفحك:',
    ignore: 'إذا لم تقم بإنشاء هذا الحساب، يمكنك تجاهل هذا البريد بأمان.',
    footer: 'AGRINEX · منصة الفلاحة والاستثمار — بيوكرى، شتوكة آيت باها، المغرب',
  },
};

export function renderVerificationEmail(params: {
  name: string;
  url: string;
  expiresInHours: number;
  lang: EmailLanguage;
}): RenderedEmail {
  const copy = COPY[params.lang];
  const trimmedName = params.name.trim();
  const displayName = trimmedName || (params.lang === 'ar' ? 'عضو AGRINEX' : 'AGRINEX member');
  const safeUrl = escapeHtml(params.url);
  const greeting = escapeHtml(copy.greeting(displayName));

  const html = `<!doctype html>
<html lang="${params.lang}" dir="${copy.dir}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(copy.subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f8f7f2;font-family:Arial,Helvetica,sans-serif;color:#0d2537;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(copy.preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f7f2;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid rgba(196,154,108,0.35);border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background-color:#0d2537;padding:22px 28px;color:#f8f7f2;font-size:20px;font-weight:bold;letter-spacing:0.5px;">
                AGRINEX
              </td>
            </tr>
            <tr>
              <td style="padding:30px 28px;">
                <p style="margin:0 0 16px;font-size:16px;font-weight:bold;">${greeting}</p>
                <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#334155;">
                  ${escapeHtml(copy.intro(params.expiresInHours))}
                </p>
                <p style="margin:0 0 28px;text-align:center;">
                  <a href="${safeUrl}" style="display:inline-block;background-color:#688b44;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:13px 26px;border-radius:8px;">
                    ${escapeHtml(copy.button)}
                  </a>
                </p>
                <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#64748b;">
                  ${escapeHtml(copy.fallback)}
                </p>
                <p style="margin:0 0 24px;font-size:12px;line-height:1.6;word-break:break-all;">
                  <a href="${safeUrl}" style="color:#0d2537;">${safeUrl}</a>
                </p>
                <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
                  ${escapeHtml(copy.ignore)}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;border-top:1px solid rgba(196,154,108,0.25);font-size:11px;line-height:1.5;color:#64748b;">
                ${escapeHtml(copy.footer)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    copy.greeting(displayName),
    '',
    copy.intro(params.expiresInHours),
    '',
    `${copy.button}: ${params.url}`,
    '',
    copy.fallback,
    params.url,
    '',
    copy.ignore,
    '',
    copy.footer,
  ].join('\n');

  return { subject: copy.subject, html, text };
}
