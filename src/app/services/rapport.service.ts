import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { RapportRequestDto, RapportResponseDto, RapportStatutDto } from '../core/dtos/rapport.dto';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RapportService {

  private baseUrl = `${environment.apiUrl}/rapports`;

  constructor(private http: HttpClient) {}

  creerRapport(dto: RapportRequestDto): Observable<RapportResponseDto> {
    return this.http.post<RapportResponseDto>(this.baseUrl, dto);
  }

  modifierStatut(id: string, dto: RapportStatutDto): Observable<RapportResponseDto> {
    return this.http.patch<RapportResponseDto>(`${this.baseUrl}/${id}/statut`, dto);
  }

  modifierRapport(id: string, dto: RapportRequestDto): Observable<RapportResponseDto> {
    return this.http.put<RapportResponseDto>(`${this.baseUrl}/${id}`, dto);
  }

  listerParUtilisateur(utilisateurId: string): Observable<RapportResponseDto[]> {
    return this.http.get<RapportResponseDto[]>(`${this.baseUrl}/utilisateur/${utilisateurId}`);
  }

  listerMesRapports(): Observable<RapportResponseDto[]> {
    return this.http.get<RapportResponseDto[]>(`${this.baseUrl}/mes-rapports`);
  }

  getAll(): Observable<RapportResponseDto[]> {
    return this.http.get<RapportResponseDto[]>(this.baseUrl);
  }
  
}
