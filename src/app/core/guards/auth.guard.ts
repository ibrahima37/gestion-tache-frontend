import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenServiceService } from '../../services/token-service.service';

export const authGuard: CanActivateFn = (route, state) => {
  const tokenService = inject(TokenServiceService);
  const router = inject(Router);

  const token = tokenService.getToken();

  if (!token) {
    router.navigate(['/login']);
    return false;
  }
  return true;
};

export const droitGuard = (droitRequis: string): CanActivateFn => {
  return (route, state) => {
    const tokenService = inject(TokenServiceService);
    const router = inject(Router);

    if (!tokenService.getToken()) {
      router.navigate(['/login']);
      return false;
    }

    if (!tokenService.hasDroit(droitRequis)) {
      // Pas le droit -> on le renvoie au dashboard
      router.navigate(['/dashboard']);
      return false;
    }

    return true;
  };
};

export const profilGuard = (profilsAutorises: string[]): CanActivateFn => {
  return (route, state) => {
    const tokenService = inject(TokenServiceService);
    const router = inject(Router);

    const payload = tokenService.getPayload();
    // Ton JWT a : "profils": ["SUPER_ADMIN", "ADMIN"]
    const profilsUser: string[] = payload?.profils ?? [];

    const autorise = profilsUser.some(p => profilsAutorises.includes(p));

    if (!autorise) {
      router.navigate(['/dashboard']);
      return false;
    }
    return true;
  };
};