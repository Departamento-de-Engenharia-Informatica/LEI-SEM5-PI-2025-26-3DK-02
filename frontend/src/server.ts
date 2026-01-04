import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import fs from 'fs';
import http from 'http';
import https from 'https';

// Path to the compiled browser application
const browserDistFolder = join(import.meta.dirname, '../browser');

// Create an Express application and Angular SSR engine
const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Example Express REST API endpoints can be defined here.
 * Uncomment and implement if you need custom server endpoints.
 */

/**
 * Serve static files from the browser distribution folder.
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use(async (req, res, next) => {
  try {
    const response = await angularApp.handle(req);

    if (response) {
      // If SSR produced a response, send it and end middleware
      writeResponseToNodeResponse(response, res);
      return;
    }

    // Fallback: serve index.html from browser build if present
    try {
      const indexPath = join(browserDistFolder, 'index.html');
      if (fs.existsSync(indexPath)) {
        const indexHtml = fs.readFileSync(indexPath, 'utf-8');
        res.setHeader('Content-Type', 'text/html');
        res.status(200).send(indexHtml);
        return;
      }
    } catch (e) {
      console.error('Error serving fallback index.html:', e);
    }

    // If no SSR response and no index.html, continue to next middleware
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * If SSL_KEY_PATH and SSL_CERT_PATH environment variables are provided,
 * the server will start in HTTPS mode on HTTPS_PORT. Otherwise it falls back to HTTP.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = parseInt(process.env['PORT'] || '4000', 10);
  const httpsPortEnv = process.env['HTTPS_PORT'];
  const httpsPort = httpsPortEnv ? parseInt(httpsPortEnv, 10) : null;
  const keyPath = process.env['SSL_KEY_PATH'];
  const certPath = process.env['SSL_CERT_PATH'];

  // If all HTTPS variables are provided, attempt to start an HTTPS server.
  if (httpsPort && keyPath && certPath) {
    try {
      const options = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      };
      https.createServer(options, app).listen(httpsPort, (error?: Error) => {
        if (error) {
          throw error;
        }
        console.log(
          `Node Express HTTPS server listening on https://localhost:${httpsPort}`,
        );
      });
    } catch (e) {
      console.error('Failed to start HTTPS server. Falling back to HTTP:', e);
      http.createServer(app).listen(port, () => {
        console.log(`Node Express server listening on http://localhost:${port}`);
      });
    }
  } else {
    // No HTTPS configuration provided; start HTTP server.
    app.listen(port, (error?: Error) => {
      if (error) {
        throw error;
      }
      console.log(`Node Express server listening on http://localhost:${port}`);
    });
  }
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
