import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenServiceService } from '../../services/token-service.service';

export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenServiceService);
  const router = inject(Router);

  return tokenService.getToken()
    ? true
    : router.createUrlTree(['/login']);
};

export const droitGuard = (droitRequis: string): CanActivateFn => {
  return () => {
    const tokenService = inject(TokenServiceService);
    const router = inject(Router);

    if (!tokenService.getToken()) {
      return router.createUrlTree(['/login']);
    }

    return tokenService.hasDroit(droitRequis)
      ? true
      : router.createUrlTree(['/dashboard']);
  };
};

export const profilGuard = (profilsAutorises: string[]): CanActivateFn => {
  return () => {
    const tokenService = inject(TokenServiceService);
    const router = inject(Router);

     if (!tokenService.getToken()) {
      return router.createUrlTree(['/login']);
    }

    const payload = tokenService.getPayload();
    const profilsUser: string[] = (payload?.profils ?? []).map((p: any) =>
      (p.nomProfil ?? p).toString().toUpperCase().replace(/[\s-]/g, '_')
    );

    const autorise = profilsUser.some(p => profilsAutorises.includes(p));

    return autorise
      ? true
      : router.createUrlTree(['/dashboard']);
  };
};