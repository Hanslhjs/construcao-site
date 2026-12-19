import { Resend } from 'resend';

/**
 * Envio de e-mails transacionais via Resend.
 *
 * Regras:
 * - Sem `RESEND_API_KEY`, nada é enviado (o app funciona normalmente).
 * - E-mails são "best effort": qualquer falha é logada e nunca quebra o envio
 *   da manifestação.
 * - Só envia para o aluno quando o campo de contato parece um e-mail válido
 *   (o campo aceita e-mail ou telefone).
 */

const DEFAULT_FROM = 'Grêmio Construção <onboarding@resend.dev>';
const DEFAULT_SITE_URL = 'http://localhost:3000';

const TYPE_LABELS: Record<string, string> = {
  SUGESTAO: 'Sugestão',
  RECLAMACAO: 'Reclamação',
  IDEIA: 'Ideia',
  RELATO: 'Relato',
  DEMANDA: 'Demanda',
  OUTRO: 'Não sei onde encaixar',
};

export interface ManifestationEmailData {
  protocol: string;
  type: string;
  tema?: string | null;
  title: string;
  authorName?: string | null;
  authorEmail?: string | null;
}

export function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const email = value.trim();
  if (email.length === 0 || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '');
}

function getFromAddress(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
}

function getTypeLabel(type: string): string {
  return TYPE_LABELS[type] ?? type;
}

function layout(options: { preheader: string; heading: string; body: string }): string {
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(options.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f3ece1;font-family:Arial,Helvetica,sans-serif;color:#231f1a;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(options.preheader)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3ece1;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#fdf8f0;border:1px solid #d9cbb8;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background-color:#c95836;padding:18px 24px;color:#fdf8f0;font-size:13px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">
                Grêmio Estudantil Construção
              </td>
            </tr>
            <tr>
              <td style="padding:28px 24px 8px 24px;">
                <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.2;color:#231f1a;">${escapeHtml(options.heading)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 24px 28px 24px;font-size:15px;line-height:1.6;color:#3a342c;">
                ${options.body}
              </td>
            </tr>
            <tr>
              <td style="background-color:#231f1a;padding:14px 24px;color:#b9ad9c;font-size:12px;line-height:1.5;">
                Grêmio Estudantil Construção — sua voz constrói.<br />
                Este é um e-mail automático; não responda a esta mensagem.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function protocolBlock(protocol: string): string {
  return `<div style="margin:20px 0;padding:16px;background-color:#f3ece1;border:1px dashed #c95836;border-radius:6px;text-align:center;">
    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7a6a58;margin-bottom:6px;">Seu protocolo</div>
    <div style="font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:bold;letter-spacing:1px;color:#231f1a;">${escapeHtml(protocol)}</div>
  </div>`;
}

function button(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background-color:#231f1a;color:#fdf8f0;text-decoration:none;padding:12px 20px;border-radius:4px;font-weight:bold;font-size:14px;letter-spacing:0.5px;">${escapeHtml(label)}</a>`;
}

export function buildProtocolCreatedEmail(data: {
  protocol: string;
  type: string;
  tema?: string | null;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const { protocol, type, tema, siteUrl } = data;
  const typeLabel = getTypeLabel(type);
  const temaLabel = typeof tema === 'string' ? tema.trim() : '';
  const temaHtml = temaLabel
    ? ` Tema: <strong>${escapeHtml(temaLabel)}</strong>.`
    : '';
  const trackingUrl = `${siteUrl}/acompanhar/?protocolo=${encodeURIComponent(protocol)}`;
  const subject = `Seu protocolo ${protocol} — Grêmio Construção`;

  const body = `
    <p style="margin:0 0 12px 0;">Recebemos sua manifestação do tipo <strong>${escapeHtml(typeLabel)}</strong>.${temaHtml} Guarde o protocolo abaixo para acompanhar o andamento.</p>
    ${protocolBlock(protocol)}
    <p style="margin:0 0 20px 0;">Consulte o status e a resposta do Grêmio a qualquer momento:</p>
    <p style="margin:0 0 20px 0;">${button(trackingUrl, 'Acompanhar manifestação')}</p>
    <p style="margin:0 0 8px 0;font-size:13px;color:#7a6a58;">Link direto:<br /><a href="${escapeHtml(trackingUrl)}" style="color:#c95836;word-break:break-all;">${escapeHtml(trackingUrl)}</a></p>
    <p style="margin:16px 0 0 0;font-size:13px;color:#7a6a58;">Se você não enviou esta manifestação, ignore este e-mail.</p>
  `;

  const html = layout({
    preheader: `Protocolo ${protocol} — acompanhe sua manifestação`,
    heading: 'Manifestação recebida!',
    body,
  });

  const text = [
    'Grêmio Estudantil Construção',
    '',
    'Recebemos sua manifestação e geramos seu protocolo:',
    protocol,
    `Tipo: ${typeLabel}`,
    ...(temaLabel ? [`Tema: ${temaLabel}`] : []),
    '',
    `Acompanhe o status e a resposta em: ${trackingUrl}`,
    '',
    'Se você não enviou esta manifestação, ignore este e-mail.',
  ].join('\n');

  return { subject, html, text };
}

export function buildAdminNewManifestationEmail(data: {
  protocol: string;
  type: string;
  tema?: string | null;
  title: string;
  authorName?: string | null;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const { protocol, type, tema, title, authorName, siteUrl } = data;
  const typeLabel = getTypeLabel(type);
  const temaLabel = typeof tema === 'string' ? tema.trim() : '';
  const adminUrl = `${siteUrl}/admin/`;
  const subject = `Nova manifestação — ${protocol}`;
  const name = typeof authorName === 'string' ? authorName.trim() : '';
  const identification = name
    ? `Identificada como <strong>${escapeHtml(name)}</strong>`
    : 'Anônima';

  const body = `
    <p style="margin:0 0 12px 0;">Uma nova manifestação foi registrada no site.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px 0;font-size:14px;border-collapse:collapse;">
      <tr><td style="padding:6px 0;color:#7a6a58;width:110px;">Protocolo</td><td style="padding:6px 0;font-family:'Courier New',Courier,monospace;font-weight:bold;">${escapeHtml(protocol)}</td></tr>
      <tr><td style="padding:6px 0;color:#7a6a58;">Tipo</td><td style="padding:6px 0;">${escapeHtml(typeLabel)}</td></tr>
      ${temaLabel ? `<tr><td style="padding:6px 0;color:#7a6a58;">Tema</td><td style="padding:6px 0;">${escapeHtml(temaLabel)}</td></tr>` : ''}
      <tr><td style="padding:6px 0;color:#7a6a58;">Título</td><td style="padding:6px 0;">${escapeHtml(title)}</td></tr>
      <tr><td style="padding:6px 0;color:#7a6a58;">Identificação</td><td style="padding:6px 0;">${identification}</td></tr>
    </table>
    <p style="margin:0 0 20px 0;">${button(adminUrl, 'Abrir painel do Grêmio')}</p>
    <p style="margin:0;font-size:13px;color:#7a6a58;">Acesse o painel para ler o conteúdo completo, responder e atualizar o status.</p>
  `;

  const html = layout({
    preheader: `Nova manifestação ${protocol} (${typeLabel})`,
    heading: 'Nova manifestação recebida',
    body,
  });

  const text = [
    'Grêmio Estudantil Construção — nova manifestação',
    '',
    `Protocolo: ${protocol}`,
    `Tipo: ${typeLabel}`,
    ...(temaLabel ? [`Tema: ${temaLabel}`] : []),
    `Título: ${title}`,
    `Identificação: ${name || 'Anônima'}`,
    '',
    `Abra o painel: ${adminUrl}`,
  ].join('\n');

  return { subject, html, text };
}

/**
 * Envia o protocolo para o aluno (se o contato for um e-mail) e alerta o
 * admin (se `ADMIN_NOTIFICATION_EMAIL` estiver definido).
 *
 * Nunca lança: falhas são apenas logadas.
 */
export async function sendManifestationEmails(data: ManifestationEmailData): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;

  const siteUrl = getSiteUrl();
  const from = getFromAddress();
  const resend = new Resend(apiKey);

  const jobs: Array<{
    label: string;
    to: string;
    subject: string;
    html: string;
    text: string;
  }> = [];

  const contact = typeof data.authorEmail === 'string' ? data.authorEmail.trim() : '';
  if (isValidEmail(contact)) {
    jobs.push({
      label: 'aluno',
      to: contact,
      ...buildProtocolCreatedEmail({
        protocol: data.protocol,
        type: data.type,
        tema: data.tema,
        siteUrl,
      }),
    });
  }

  const adminContact = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (isValidEmail(adminContact)) {
    jobs.push({
      label: 'admin',
      to: adminContact,
      ...buildAdminNewManifestationEmail({
        protocol: data.protocol,
        type: data.type,
        tema: data.tema,
        title: data.title,
        authorName: data.authorName ?? null,
        siteUrl,
      }),
    });
  }

  if (jobs.length === 0) return;

  const results = await Promise.allSettled(
    jobs.map(async (job) => {
      const { error } = await resend.emails.send({
        from,
        to: job.to,
        subject: job.subject,
        html: job.html,
        text: job.text,
      });

      if (error) {
        throw new Error(`${job.label}: ${error.name} (${error.statusCode ?? 'sem status'}) — ${error.message}`);
      }
    })
  );

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      const job = jobs[index];
      console.error(
        `[email] Falha ao enviar e-mail de ${job?.label ?? 'desconhecido'} (${data.protocol}):`,
        result.reason
      );
    }
  });
}
