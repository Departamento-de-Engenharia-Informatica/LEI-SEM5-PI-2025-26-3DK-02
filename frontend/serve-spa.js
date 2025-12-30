const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 4201;
const staticDir = path.join(__dirname, 'dist', 'frontend', 'browser');

app.use(express.static(staticDir, { index: false }));

// Fallback for SPA: return index.csr.html for any request that accepts HTML
app.use((req, res, next) => {
  const accept = req.headers.accept || '';
  if (accept.indexOf('text/html') !== -1) {
    res.sendFile(path.join(staticDir, 'index.csr.html'));
    return;
  }
  next();
});

// If nothing handled it, send 404
app.use((req, res) => res.status(404).end());

app.listen(port, () => {
  console.log(`SPA server serving ${staticDir} on http://localhost:${port}`);
});
