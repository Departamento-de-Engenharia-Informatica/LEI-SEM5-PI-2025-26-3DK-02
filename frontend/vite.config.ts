import { defineConfig } from 'vite';
import { angular } from '@angular-devkit/build-angular/plugins';

export default defineConfig({
  plugins: [angular()],
  server: {
    port: 4200,
    open: true,
    historyApiFallback: true, // garante que o F5/reload em /login funciona
  },
});
