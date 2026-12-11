import { HttpInterceptorFn, HttpErrorResponse } from "@angular/common/http";
import { TokenServiceService } from "../../services/token-service.service";
import { inject } from "@angular/core";

export const authInterceptor: HttpInterceptorFn = (req, next)=> {

  const tokenService = inject(TokenServiceService);
  const token = tokenService.getToken();

  console.log('INTERCEPTOR APPELÉ pour', req.url, 'TOKEN =', token ? 'OK' : 'NULL');

  const isAuthRoute = req.url.includes('/auth/login') || req.url.includes('/auth/register');

  if (token && !isAuthRoute) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req);
};