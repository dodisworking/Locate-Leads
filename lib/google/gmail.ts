import { google } from 'googleapis';

export interface GmailAuthTokens {
  access_token: string;
  refresh_token: string;
  expiry_date?: number;
}

export async function createGmailClient(tokens: GmailAuthTokens) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    process.env.GMAIL_REDIRECT_URI || 'http://localhost:3000/api/gmail/callback'
  );

  oauth2Client.setCredentials({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expiry_date: tokens.expiry_date,
  });

  // Refresh token if needed
  if (tokens.expiry_date && tokens.expiry_date <= Date.now()) {
    const { credentials } = await oauth2Client.refreshAccessToken();
    oauth2Client.setCredentials(credentials);
  }

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

export async function sendEmail(
  gmail: any,
  to: string,
  subject: string,
  body: string,
  fromEmail?: string
): Promise<string> {
  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/html; charset=utf-8',
    '',
    body.replace(/\n/g, '<br>'),
  ];

  const email = emailLines.join('\r\n').trim();
  const encodedEmail = Buffer.from(email)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodedEmail,
    },
  });

  return response.data.id || '';
}

export async function getEmailThread(gmail: any, threadId: string) {
  const response = await gmail.users.threads.get({
    userId: 'me',
    id: threadId,
  });

  return response.data;
}

export async function listEmails(gmail: any, query?: string) {
  const response = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    maxResults: 50,
  });

  return response.data.messages || [];
}

export function getAuthUrl(): string {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    process.env.GMAIL_REDIRECT_URI || 'http://localhost:3000/api/gmail/callback'
  );

  const scopes = [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/gmail.readonly',
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent',
  });
}
