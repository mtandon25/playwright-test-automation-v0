const { google } = require('googleapis'); 

const gmail = google.gmail('v1');

async function fetchEmails(query = '',context) {
  const authClient = new google.auth.OAuth2();
  authClient.setCredentials({ access_token: context.portalAdminConfig.gmailAuthToken });

  const response = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    auth: authClient
  });

  const messages = response.data.messages || [];
  const emails = [];

  for (const message of messages) {
    const email = await gmail.users.messages.get({
      userId: 'me',
      id: message.id,
      auth: authClient
    });

    const body = extractEmailBody(email.data);
    const link = extractLinkFromText(body);

    emails.push({
      id: email.data.id,
      snippet: email.data.snippet,
      body,
      link
    });
  }

  return emails;
}

function extractEmailBody(email) {
  const payload = email.payload;

  if (payload.body && payload.body.data) {
    return decodeBase64(payload.body.data);
  }

  if (payload.parts && payload.parts.length > 0) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body && part.body.data) {
        return decodeBase64(part.body.data);
      }
      if (part.mimeType === 'text/html' && part.body && part.body.data) {
        return decodeBase64(part.body.data);
      }
    }
  }

  return null; 
}

function decodeBase64(data) {
  const buff = Buffer.from(data, 'base64');
  return buff.toString('utf-8');
}

function extractLinkFromText(body) {
  const regex = /https?:\/\/[^\s]+/;
  const match = body.match(regex);
  return match ? match[0] : null;
}

module.exports = { fetchEmails };
