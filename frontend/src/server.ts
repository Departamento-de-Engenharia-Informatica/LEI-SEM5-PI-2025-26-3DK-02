import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Corrige __dirname em módulos ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Aponta para a pasta de build Angular
const browserDistFolder = join(__dirname, '../frontend/src');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Serve arquivos estáticos da build Angular
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  })
);

/**
 * Rotas API podem ser definidas aqui
 * Exemplo: app.get('/api/test', (req, res) => res.json({ ok: true }));
 */

/**
 * SPA catch-all e SSR
 * - Qualquer rota que não seja /api ou /assets vai ser tratada pelo Angular
 */
app.use(async (req, res, next) => {
  try {
    // Deixa passar rotas de API ou assets
    if (req.url.startsWith('/api') || req.url.startsWith('/assets')) {
      return next();
    }

    // Tenta renderizar via SSR
    const response = await angularApp.handle(req);
    if (response) {
      return writeResponseToNodeResponse(response, res);
    }

    // Se não houver SSR, retorna index.html para SPA
    res.sendFile(join(browserDistFolder, 'index.html'));
  } catch (err) {
    next(err);
  }
});

/**
 * Start do servidor
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (err) => {
    if (err) throw err;
    console.log(`Servidor Node Express rodando em http://localhost:${port}`);
  });
}

/**
 * Request handler usado pelo Angular CLI ou Firebase Cloud Functions
 */
export const reqHandler = createNodeRequestHandler(app);
