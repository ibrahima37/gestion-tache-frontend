import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthResponse, ChangerMotDePasseDto, CreerPersonneDto, LoginRequest, PersonneDto, ReinitialisationMotDePasseDto } from '../core/dtos/personne.dto';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Droit } from '../core/enums/droit.enum';
import { TokenServiceService } from './token-service.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class PersonneService {
  
  private baseUrl = `${environment.apiUrl}/auth`;

  constructor(
    private http: HttpClient, 
    private tokenService: TokenServiceService, 
    private router: Router){} 

  inscription(dto: CreerPersonneDto): Observable<AuthResponse>{
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, dto);
  }

  connexion(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, request);
  }

  listerPersonnes(): Observable<PersonneDto[]> {
    return this.http.get<PersonneDto[]>(`${this.baseUrl}/personnes`);
  }
  
  getPersonneById(id: string): Observable<PersonneDto> {
    return this.http.get<PersonneDto>(`${this.baseUrl}/personnes/${id}`);
  }

  personneConnecter(): Observable<PersonneDto> {
    return this.http.get<PersonneDto>(`${this.baseUrl}/personneconnecter`);
  }

  motDePasseOublie(email: string): Observable<string> {
    const params = new HttpParams().set('email', email);
    return this.http.post(`${this.baseUrl}/forgot-password`, null, {
      params,
      responseType: 'text' 
    });
  }

  reinitialiserMotDePasse(dto: ReinitialisationMotDePasseDto): Observable<string> {
     return this.http.post(`${this.baseUrl}/reset-password`, dto, {
      responseType: 'text' 
    });
  }

  logout(): void {
    // 1. On prévient D'ABORD le backend, tant qu'on a encore le token
    this.deconnexion().subscribe({
      next: () => this.clearAndRedirect(),
      error: () => this.clearAndRedirect() // même si le backend fail, on déconnecte quand même
    });
  }

  private clearAndRedirect(): void {
    this.tokenService.clear();
    this.router.navigate(['/login']);
  }

  deconnexion(): Observable<string> {
    return this.http.post<string>(`${this.baseUrl}/logout`, {});
  }

  changerMotDePasse(dto: ChangerMotDePasseDto): Observable<string> {
    return this.http.put(`${this.baseUrl}/change-password`, dto,
      {
        responseType: 'text'
      }
    );
  }

  changerStatut(id: string, statut: boolean): Observable<PersonneDto> {
    return this.http.put<PersonneDto>(`${this.baseUrl}/${id}/statut?statut=${statut}`, {});
  }

  // can(droit: Droit): boolean {
  //   const user = this.currentUser;
  //   if (!user) return false;

  //   // ✅ 1. SUPERADMIN = tout, toujours, même sans cocher dans Settings
  //   if (user.profile?.nomProfil === 'SUPERADMIN') return true;

  //   // ✅ 2. Sinon, on regarde ce qui est coché dans Settings pour son profil
  //   return user.profile?.droits?.includes(droit) ?? false;
  // }

  // // ✅ Pour les boutons "Désactiver" / "Attribuer profil"
  // peutGererPersonne(): boolean {
  //   return this.can(Droit.DESACTIVER_PERSONNE) || this.can(Droit.ATTRIBUER_PROFIL);
  // }
}
