import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenServiceService {

  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem('token');
  }

  setToken(token: string): void {
    if (!this.isBrowser) return;
    localStorage.setItem('token', token);
  }

  getUser(): any | null {
    if (!this.isBrowser) return null;
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  setUser(user: any): void {
    if (!this.isBrowser) return;
    localStorage.setItem('user', JSON.stringify(user));
  }

  clear(): void {
    if (!this.isBrowser) return;
    localStorage.removeItem('token')
    localStorage.removeItem('user');
  }

  // ✅ Pratique pour ton Appbar : vérifier un droit
  hasDroit(droit: string): boolean {
     const payload = this.getPayload();
    if (!payload || !payload.droits) return false;
    return payload.droits.includes(droit);
  }

  getPayload(): any | null {
    if (!this.isBrowser) return null;

    const token = this.getToken();
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }

  getPrenomNom(): string {
    const payload = this.getPayload();
    if (!payload) return '';
    return `${payload.prenoms ?? ''} ${payload.nom ?? ''}`.trim();
  }

  getPersonneId(): string | null {
    return this.getUser()?.personneId ?? null;
  }

  estAdmin(): boolean {
    const profils: string[] = (this.getPayload()?.profils ?? []).map((p: any) =>
      (p.nomProfil ?? p).toString().toUpperCase().replace(/[\s-]/g, '_')
    );
    return profils.includes('SUPER_ADMIN') || profils.includes('ADMIN');
  }
}