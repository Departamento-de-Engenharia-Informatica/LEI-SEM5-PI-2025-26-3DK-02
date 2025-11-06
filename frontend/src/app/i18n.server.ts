import { APP_INITIALIZER, Provider } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Provider server-side: lê os ficheiros JSON já gerados em dist durante o prerender
// e injeta-os no TranslateService para evitar pedidos HTTP durante SSR.
export const serverTranslateProviders: Provider[] = [
  {
    provide: APP_INITIALIZER,
    useFactory: (translate: TranslateService) => {
      return () => {
        try {
          // Tenta vários caminhos: primeiro a versão já construída (dist),
          // caso contrário tenta a pasta de fonte (src/assets)
          const candidates = [
            join(process.cwd(), 'dist', 'frontend', 'browser', 'assets', 'i18n'),
            join(process.cwd(), 'src', 'assets', 'i18n'),
            join(process.cwd(), 'frontend', 'src', 'assets', 'i18n')
          ];

          let base: string | undefined;
          for (const c of candidates) {
            try {
              // verifica existência
              readFileSync(join(c, 'en.json'), 'utf8');
              base = c;
              break;
            } catch {
              // ignorar e testar next
            }
          }

          if (!base) {
            throw new Error('No translation folder found in candidates: ' + candidates.join(', '));
          }

          const en = JSON.parse(readFileSync(join(base, 'en.json'), 'utf8'));
          const pt = JSON.parse(readFileSync(join(base, 'pt.json'), 'utf8'));
          translate.setTranslation('en', en, true);
          translate.setTranslation('pt', pt, true);
          translate.setDefaultLang('en');
          translate.use('en');
        } catch (e) {
          console.warn('serverTranslateProviders: could not load translations', e);
        }
        return Promise.resolve();
      };
    },
    deps: [TranslateService],
    multi: true
  }
];
