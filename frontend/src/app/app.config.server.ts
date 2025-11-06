import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { serverTranslateProviders } from './i18n.server';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes))
    ,
    // Preload traduções no servidor para evitar pedidos HTTP durante SSR
    ...serverTranslateProviders
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
