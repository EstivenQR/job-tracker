import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './interceptors/auth-interceptor';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authInterceptor])
    ) /*Angular no incluye el cliente HTTP por defecto. provideHttpClient() lo activa para toda la aplicación. 
                        Sin esta línea, el inject(HttpClient) del servicio fallaría con un error de "No provider".*/
    
  ]
};
