import { buildApp } from './app';
import { runMigrations } from './database/migrate';
import { config } from './config';

async function start() {
  runMigrations();

  const app = await buildApp({ logger: true });

  try {
    await app.listen({ port: config.port, host: config.host });
    console.log(`Server running at http://${config.host}:${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
