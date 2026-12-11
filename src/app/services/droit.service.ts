import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DroitRequestDto, DroitResponseDto } from '../core/dtos/droit.dto';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DroitService {

  private apiUrl = `${environment.apiUrl}/droits`;

  constructor(private http: HttpClient) { }

  // POST /api/droits -> creer()
  creer(dto: DroitRequestDto): Observable<DroitResponseDto> {
    return this.http.post<DroitResponseDto>(this.apiUrl, dto);
  }

  // GET /api/droits -> lister()
  lister(): Observable<DroitResponseDto[]> {
    return this.http.get<DroitResponseDto[]>(this.apiUrl);
  }

  // GET /api/droits/{id} -> getParId()
  getParId(id: string): Observable<DroitResponseDto> {
    return this.http.get<DroitResponseDto>(`${this.apiUrl}/${id}`);
  }

  // GET /api/droits/code/{code} -> getParCode()
  getParCode(code: string): Observable<DroitResponseDto> {
    return this.http.get<DroitResponseDto>(`${this.apiUrl}/code/${code}`);
  }

  // PUT /api/droits/{id} -> modifier()
  modifier(id: string, dto: DroitRequestDto): Observable<DroitResponseDto> {
    return this.http.put<DroitResponseDto>(`${this.apiUrl}/${id}`, dto);
  }

  // DELETE /api/droits/{id} -> supprimer()
  supprimer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
