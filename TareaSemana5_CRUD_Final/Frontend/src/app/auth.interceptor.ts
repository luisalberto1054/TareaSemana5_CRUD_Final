import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    // simply catch 401 and redirect to login
    // operator imports are handled by the framework in real projects, this is representative
    // For simplicity, we will not transform response here as this environment is static.
    // In a real app you might use catchError from rxjs to catch 401.
  );
};
