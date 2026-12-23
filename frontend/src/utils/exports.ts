import { jsPDF } from 'jspdf';
import { apiUrl } from '../api';
import type { EmailReceipt, MeetingRecord, OrderRecord } from '../types';

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const escapeCell = (val: string | number | boolean) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes(';')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))];
  // UTF-8 BOM ensures Excel opens accented French characters cleanly
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportRowsToPdf(title: string, headers: string[], rows: (string | number)[][], filename: string) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFillColor(13, 37, 55); // #0D2537
  doc.rect(0, 0, 842, 64, 'F');
  doc.setTextColor(248, 247, 242);
  doc.setFontSize(16);
  doc.text(`AGRINEX — ${title}`, 32, 38);
  doc.setFontSize(9);
  doc.setTextColor(242, 201, 76);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 640, 38);

  let y = 94;
  const colWidth = Math.max(80, Math.floor(778 / Math.max(1, headers.length)));

  doc.setFillColor(240, 237, 228);
  doc.rect(32, y - 14, 778, 22, 'F');
  doc.setTextColor(13, 37, 55);
  doc.setFontSize(9);
  headers.forEach((h, i) => {
    doc.text(String(h).slice(0, 22), 38 + i * colWidth, y);
  });

  y += 22;
  doc.setFontSize(8.5);
  rows.forEach((row, rIdx) => {
    if (y > 545) {
      doc.addPage();
      y = 50;
    }
    if (rIdx % 2 === 1) {
      doc.setFillColor(249, 248, 244);
      doc.rect(32, y - 12, 778, 18, 'F');
    }
    row.forEach((cell, i) => {
      doc.setTextColor(35, 50, 65);
      doc.text(String(cell ?? '').slice(0, 28), 38 + i * colWidth, y);
    });
    y += 18;
  });

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function generateOrderInvoicePdf(order: OrderRecord) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  // Header
  doc.setFillColor(13, 37, 55);
  doc.rect(0, 0, 595, 92, 'F');
  doc.setTextColor(242, 201, 76);
  doc.setFontSize(22);
  doc.text('AGRINEX', 40, 42);
  doc.setTextColor(248, 247, 242);
  doc.setFontSize(10);
  doc.text('Easy to Invest. Safe to Grow.', 40, 60);
  doc.text('Biougra, Chtouka-Ait Baha, Souss-Massa, Morocco', 40, 74);

  doc.setFontSize(14);
  doc.text('FACTURE / INVOICE', 415, 42);
  doc.setFontSize(10);
  doc.text(`Ref: ${order.orderNumber}`, 415, 60);
  doc.text(`Paiement: Cash on Delivery`, 415, 74);

  // Customer info
  let y = 130;
  doc.setTextColor(13, 37, 55);
  doc.setFontSize(11);
  doc.text('Client / Destinataire:', 40, y);
  doc.setFontSize(10);
  doc.setTextColor(60, 72, 84);
  doc.text(order.customerName, 40, y + 18);
  doc.text(`Email: ${order.customerEmail}`, 40, y + 33);
  doc.text(`Tel: ${order.customerPhone}`, 40, y + 48);
  doc.text(`Adresse: ${order.deliveryAddress}, ${order.city}`, 40, y + 63);

  // Table header
  y = 225;
  doc.setFillColor(104, 139, 68);
  doc.rect(40, y - 16, 515, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.text('Article / Product', 50, y);
  doc.text('Variante', 260, y);
  doc.text('Qte', 370, y);
  doc.text('PU (MAD)', 420, y);
  doc.text('Total (MAD)', 485, y);

  y += 24;
  doc.setTextColor(13, 37, 55);
  order.items.forEach((item) => {
    doc.text(item.title.slice(0, 34), 50, y);
    doc.text(`${item.size || '-'} / ${item.color || '-'}`, 260, y);
    doc.text(String(item.quantity), 375, y);
    doc.text(item.unitPriceMad.toLocaleString('fr-FR'), 422, y);
    doc.text((item.unitPriceMad * item.quantity).toLocaleString('fr-FR'), 488, y);
    doc.setDrawColor(225, 222, 214);
    doc.line(40, y + 8, 555, y + 8);
    y += 24;
  });

  y += 16;
  doc.setFillColor(248, 247, 242);
  doc.rect(340, y - 16, 215, 44, 'F');
  doc.setFontSize(12);
  doc.setTextColor(13, 37, 55);
  doc.text(`TOTAL COD: ${order.totalMad.toLocaleString('fr-FR')} MAD`, 354, y + 10);

  doc.setFontSize(8.5);
  doc.setTextColor(100, 110, 120);
  doc.text(
    'AGRINEX Hub Biougra · Verification & tracabilite tiers de confiance · Contact: Agrinex.support1@gmail.com',
    40,
    790
  );

  doc.save(`Facture-${order.orderNumber}.pdf`);
}

export function buildGoogleCalendarUrl(meeting: Pick<MeetingRecord, 'targetParty' | 'transactionType' | 'location' | 'meetingDate' | 'meetingTime' | 'notes'>): string {
  const dateCompact = meeting.meetingDate.replace(/-/g, '');
  const timeCompact = meeting.meetingTime.replace(':', '') + '00';
  const start = `${dateCompact}T${timeCompact}`;
  const startHour = Number(meeting.meetingTime.split(':')[0] || '10');
  const endHour = String((startHour + 1) % 24).padStart(2, '0');
  const endMin = meeting.meetingTime.split(':')[1] || '00';
  const end = `${dateCompact}T${endHour}${endMin}00`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `AGRINEX Réunion Tripartite — ${meeting.transactionType}`,
    dates: `${start}/${end}`,
    details: `Interlocuteur: ${meeting.targetParty}\nObjet: ${meeting.transactionType}\nNotes: ${meeting.notes || 'Accompagnement tiers de confiance AGRINEX'}`,
    location: meeting.location || 'Biougra, Chtouka-Ait Baha, Maroc / Visioconférence AGRINEX',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(meeting: Pick<MeetingRecord, 'targetParty' | 'transactionType' | 'location' | 'meetingDate' | 'meetingTime' | 'notes'>) {
  const dateCompact = meeting.meetingDate.replace(/-/g, '');
  const timeCompact = meeting.meetingTime.replace(':', '') + '00';
  const startHour = Number(meeting.meetingTime.split(':')[0] || '10');
  const endHour = String((startHour + 1) % 24).padStart(2, '0');
  const endMin = meeting.meetingTime.split(':')[1] || '00';

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AGRINEX//Tripartite Scheduler//FR',
    'BEGIN:VEVENT',
    `UID:agrinex-${Date.now()}@agrinex.ma`,
    `DTSTART:${dateCompact}T${timeCompact}`,
    `DTEND:${dateCompact}T${endHour}${endMin}00`,
    `SUMMARY:AGRINEX — ${meeting.transactionType} (${meeting.targetParty})`,
    `LOCATION:${meeting.location || 'Biougra Hub / En ligne'}`,
    `DESCRIPTION:${(meeting.notes || 'Réunion tripartite sécurisée par AGRINEX').replace(/\n/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AGRINEX-RDV-${dateCompact}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseCsvText(csvText: string): Record<string, string>[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const splitCsvLine = (line: string) => {
    const out: string[] = [];
    let curr = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          curr += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(curr.trim());
        curr = '';
      } else {
        curr += ch;
      }
    }
    out.push(curr.trim());
    return out;
  };

  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = splitCsvLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? '';
    });
    return obj;
  });
}

export async function dispatchTransactionalEmail(
  type: string,
  recipientEmail: string,
  subject: string,
  summary: string,
  payload: Record<string, unknown> = {}
): Promise<EmailReceipt | null> {
  try {
    const res = await fetch(apiUrl('/api/notify'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, recipientEmail, subject, summary, payload }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.receipt as EmailReceipt;
  } catch {
    return null;
  }
}
