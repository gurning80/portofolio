import { serve } from '@hono/node-server';
import { join } from 'node:path';
import { buatAplikasi } from './aplikasi.js';

const folderData = process.env.DATA_DIR ?? join(process.cwd(), 'data');
const port = Number(process.env.PORT ?? '4173');
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT tidak valid');
  process.exit(1);
}

const host = process.env.HOST?.trim() || '127.0.0.1';
if (host !== '127.0.0.1' && host !== '0.0.0.0') {
  console.error('HOST tidak valid');
  process.exit(1);
}

const { app } = buatAplikasi({ folderData });
const server = serve({ fetch: app.fetch, hostname: host, port }, (info) => {
  console.log(`Portofolio siap di http://${host}:${info.port}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  console.error(err.code === 'EADDRINUSE' ? 'Port lokal sudah dipakai' : 'Server gagal dimulai');
  process.exit(1);
});
