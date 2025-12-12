import 'reflect-metadata'; // We need this in order to use @Decorators

import config from '../config';

import express from 'express';

import Logger from './loaders/logger';

async function startServer() {
  const app = express();

  await require('./loaders').default({ expressApp: app });

  app.listen(config.port, () => {

    const baseUrl = `http://localhost:${config.port}`;
    const swaggerUrl = `${baseUrl}/api/docs`;

    console.log(`
  ################################################
  🛡️  Server listening on port: ${config.port} 🛡️
  ################################################

  👉 API Base URL:   ${baseUrl}
  👉 Swagger Docs:   ${swaggerUrl}

    `);

    Logger.info(`
      ################################################
      🛡️  Server listening on port: ${config.port} 🛡️ 
      ################################################
    `);
  })
  .on('error', (err) => {      
    Logger.error(err);
    process.exit(1);
  });
}

startServer();
