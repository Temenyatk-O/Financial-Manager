const { env } = require('./config/env');
const { closePool } = require('./config/db');
const { createApp } = require('./app');

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`[server] Financial Manager API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`[server] Received ${signal}, shutting down gracefully...`);

  server.close(async (err) => {
    try {
      await closePool();
    } catch (poolErr) {
      console.error('[server] Error closing DB pool:', poolErr);
    }
    if (err) {
      console.error('[server] Error closing HTTP server:', err);
      process.exit(1);
    }
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
