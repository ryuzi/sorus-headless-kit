/** Values that must be refused before connecting. No part of them may reach a log or an error. */
export const unreadableDataUrls = [
  // Credentials, queries and fragments.
  'https://alice:secret@example.org/', 'https://alice@example.org/', 'alice:secret@example.org',
  'https://alice:secret@example.org/?token=secret#secret', 'https://example.org/?token=secret', 'https://example.org/#secret',
  'https://alice:secret?x@example.org/', 'https://alice:secret#x@example.org/', 'https://alice:secret/',
  'https://alice:secret＠example.org/', 'https://example.org/alice:secret', 'https://example.org/token=secret',
  'https://example.org/alice%3Asecret%40x', 'https://example.org/alice%EF%BC%9Asecret%EF%BC%A0x', 'https://example.org/alice%253Asecret',
  // Mistyped schemes, alone and combined with the above.
  'https:/example.org', 'https//example.org', 'https/example.org', 'https:example.org', 'https:///example.org',
  'https:\\\\example.org', 'https：//example.org', 'htps://example.org', 'ttps//example.org', 'https://https://example.org',
  'https:%2F%2Fexample.org', 'https:/%2Fexample.org', 'ftp://alice:secret@example.org/blog',
  'https:/alice:secret@example.org/', 'https//alice:secret@example.org', 'https:/secret@example.org/',
  'https:/alice%3Asecret%40example.org/', 'https:/alice:secret＠example.org/',
  'https:/alice?x@example.org/', 'https//ali#ce:secret@example.org/', 'https//alice?secret', 'ttps:/alice#secret@example.org',
  // Text copied along with the URL.
  '"https://example.org"', "'https://example.org'", 'SORUS_DATA_URL=https://example.org', 'https://example.org/"',
  '"https://alice:secret@example.org"', "'https://alice:secret@example.org'", 'SORUS_DATA_URL=https://alice:secret@example.org',
  'SORUS_DATA_URL="https:/alice?secret@example.org/"', "'https//ali#ce:secret@example.org/'", 'SORUS_DATA_URL=https//alice?x:secret@example.org',
  // Broken hosts and text.
  'bad host', 'https://bad host/?token=secret', 'https://bad host/#secret', 'https://alice:secret@bad host/',
  'https://example.org:99999', 'https://example.org/alice secret', 'https://example.org/ali\nce', 'https://example.org/%zz', 'https://', '/',
];

export const unreadableMessage = 'SORUS_DATA_URL を読み取れません。' +
  'starter/.env の SORUS_DATA_URL に /api-data/ より前の URL を指定してください（例 https://data.example.com）。';
