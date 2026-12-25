import { createServer } from 'node:http';

// Supabase's default local Site URL. Browsers preserve the fragment on a 302.
const destination = 'http://127.0.0.1:4173/tyumen-smart-city/';
const server = createServer((request, response) => {
  if (request.method !== 'GET' || request.url !== '/' || request.headers.host !== 'localhost:3000') {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(302, { Location: destination, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  response.end();
});
server.listen(3000, 'localhost');
