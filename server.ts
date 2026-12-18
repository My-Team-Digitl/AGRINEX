import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || 'jihaneelbakkali1994@gmail.com';

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (net.isIP(hostname)) {
    const parts = hostname.split('.').map(Number);
    if (parts.length === 4) {
      const [a, b] = parts;
      if (a === 10) return true;
      if (a === 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
    }
    if (hostname.startsWith('fe80:') || hostname.startsWith('fc') || hostname.startsWith('fd')) {
      return true;
    }
  }
  return false;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (isPrivateOrLocalHostname(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'agrinex-api' });
  });

  app.post('/api/notify', async (req, res) => {
    const { type, recipientEmail, subject, summary, payload } = req.body ?? {};
    if (
      typeof type !== 'string' ||
      typeof recipientEmail !== 'string' ||
      typeof subject !== 'string' ||
      typeof summary !== 'string'
    ) {
      return res.status(400).json({ error: 'Invalid notification payload' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const safeRecipient = recipientEmail.trim().slice(0, 120);
    if (!emailRegex.test(safeRecipient)) {
      return res.status(400).json({ error: 'Invalid recipient email' });
    }

    const safeType = type.trim().slice(0, 48);
    const safeSubject = subject.trim().slice(0, 160);
    const safeSummary = summary.trim().slice(0, 1000);
    const receiptId = `AGX-MAIL-${Date.now().toString(36).toUpperCase()}`;

    let deliveredViaWebhook = false;
    const webhookUrl = process.env.EMAIL_WEBHOOK_URL;
    if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const resp = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            receiptId,
            type: safeType,
            to: safeRecipient,
            cc: DEFAULT_ADMIN_EMAIL,
            subject: safeSubject,
            summary: safeSummary,
            payload: typeof payload === 'object' && payload !== null ? payload : {},
            sentAt: new Date().toISOString(),
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        deliveredViaWebhook = resp.ok;
      } catch {
        deliveredViaWebhook = false;
      }
    }

    return res.json({
      ok: true,
      receipt: {
        id: receiptId,
        to: safeRecipient,
        ccAdmin: DEFAULT_ADMIN_EMAIL,
        subject: safeSubject,
        type: safeType,
        timestamp: new Date().toISOString(),
        deliveredViaWebhook,
      },
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AGRINEX server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
