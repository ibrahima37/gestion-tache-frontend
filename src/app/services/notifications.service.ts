import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CreerNotificationDto, NotificationDto } from '../core/dtos/notification.dto';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {

  private apiUrl = `${environment.apiUrl}/notifications`;

  constructor(private http: HttpClient) {}

  // POST /api/notifications -> pour test, normalement c'est le backend qui crée
  creer(dto: CreerNotificationDto): Observable<NotificationDto> {
    return this.http.post<NotificationDto>(this.apiUrl, dto);
  }

  // GET /api/notifications/non-lues/count -> pour le badge 🔔
  compterNonLues(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/non-lues/count`);
  }

  // GET /api/notifications/mes-notifications -> pour la liste
  getMesNotifications(): Observable<NotificationDto[]> {
    return this.http.get<NotificationDto[]>(`${this.apiUrl}/mes-notifications`);
  }

  // PATCH /api/notifications/{id}/lue
  marquerCommeLue(id: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/lue`, {});
  }

  // PATCH /api/notifications/tout-lire
  toutMarquerCommeLu(): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/tout-lire`, {});
  }
}
