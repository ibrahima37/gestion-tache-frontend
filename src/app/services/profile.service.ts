import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { CreerProfilDto, ProfilDto } from '../core/dtos/profil.dto';
import { Observable } from 'rxjs';
import { Droit } from '../core/enums/droit.enum';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {

  private apiUrl = `${environment.apiUrl}/profils`;

  constructor(private http: HttpClient) {}

  ajouterProfil(dto: CreerProfilDto): Observable<ProfilDto> {
    return this.http.post<ProfilDto>(this.apiUrl, dto);
  }

  modifierProfil(id: string, dto: CreerProfilDto): Observable<ProfilDto> {
    return this.http.put<ProfilDto>(`${this.apiUrl}/${id}`, dto);
  }

  listerProfils(): Observable<ProfilDto[]> {
    return this.http.get<ProfilDto[]>(this.apiUrl);
  }

  trouverProfilParId(id: string): Observable<ProfilDto> {
    return this.http.get<ProfilDto>(`${this.apiUrl}/${id}`);
  }

  supprimerProfil(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  attribuerProfile(id: string, personneId: string): Observable<ProfilDto> {
      return this.http.patch<ProfilDto>(`${this.apiUrl}/${id}/attribution/${personneId}`, {});
  }

  attribuerProfilAUnePersonne(id: string, personneId: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/attribuer/${personneId}`, {});
  }

  retirerProfilDunePersonne(id: string, personneId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}/retirer/${personneId}`);
  }

  updateDroits(id: string, codes: string[]): Observable<ProfilDto> {
    return this.http.put<ProfilDto>(`${this.apiUrl}/${id}/droits`, codes );
  }
  
}