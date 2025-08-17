// Simple port test to verify Node can bind to the desired port independently of Express
import http from 'http';

const PORT = process.env.PORT || 5000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('ok');
});

server.on('listening', () => {
  const addr = server.address();
  console.log('[portTest] Listening on', addr);
});
server.on('error', (err) => {
  console.error('[portTest] Server error:', err);
});
server.on('close', () => {
  console.log('[portTest] Server closed');
});

server.listen(PORT);

// Keep process alive
setInterval(() => {
  console.log('[portTest] heartbeat', new Date().toISOString());
}, 15000);
