import express from 'express';
import { join } from 'node:path';
import fs from 'fs';

const browserDistFolder = join(process.cwd(), 'dist/frontend/browser');
const indexPath = join(browserDistFolder, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('ERRO: index.html não encontrado em', indexPath);
  process.exit(1);
}

const app = express();

// Servir arquivos estáticos
app.use(express.static(browserDistFolder, {
  maxAge: '1y',
  index: false,
  redirect: false
}));

// Rotas API
app.use('/api', (req, res) => res.json({ ok: true }));

// Middleware SPA fallback sem usar *
app.use((req, res, next) => {
  // Ignorar rotas API ou assets
  if (req.path.startsWith('/api') || req.path.startsWith('/assets')) {
    return next();
  }

  // Para todas as outras rotas, retorna index.html
  res.sendFile(indexPath);
});

// Start do servidor
const port = process.env['PORT'] || 4000;
app.listen(port, () => {
  console.log(`Servidor Node rodando em http://localhost:${port}`);
});
