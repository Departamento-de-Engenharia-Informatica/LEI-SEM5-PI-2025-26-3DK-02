import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

// Providers helper para configurar o loader HTTP do ngx-translate
// Usa /assets/i18n/ e extensão .json (compatível com a versão 17+ do http-loader)
export const translateHttpLoaderProviders = provideTranslateHttpLoader({
  // Use caminho relativo (sem leading slash). Com leading slash o SSR/browser podem procurar
  // no root do domínio de forma inesperada quando a app está servida em sub-path.
  prefix: 'assets/i18n/',
  suffix: '.json'
});
