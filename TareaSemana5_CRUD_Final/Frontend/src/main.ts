import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, Routes } from '@angular/router';
import { AppComponent } from './app/app.component';
import { authInterceptor } from './app/auth.interceptor';
import { HttpClientXsrfModule } from '@angular/common/http';

const routes: Routes = [
  { path: '', loadComponent: () => import('./app/product-list.component').then(m => m.ProductListComponent) },
  { path: 'crear', loadComponent: () => import('./app/product-form.component').then(m => m.ProductFormComponent) },
  { path: 'editar/:id', loadComponent: () => import('./app/product-form.component').then(m => m.ProductFormComponent) },
  { path: 'login', loadComponent: () => import('./app/login.component').then(m => m.LoginComponent) },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes),
    // configure XSRF to use cookie name 'XSRF-TOKEN' which backend sets
    { provide: 'NG_XSRF_COOKIE_NAME', useValue: 'XSRF-TOKEN' },
    { provide: 'NG_XSRF_HEADER_NAME', useValue: 'X-XSRF-TOKEN' }
  ]
}).catch(err => console.error(err));
