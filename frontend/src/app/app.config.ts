import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

// HTTP + ngx-translate
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { translateHttpLoaderProviders } from './i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    // Importa o HttpClientModule e o TranslateModule (forRoot) para browser + server
    importProvidersFrom(
      HttpClientModule,
      TranslateModule.forRoot()
    ),
    // Providers do http-loader do ngx-translate (prefix/suffix)
    ...translateHttpLoaderProviders
  ]
};
