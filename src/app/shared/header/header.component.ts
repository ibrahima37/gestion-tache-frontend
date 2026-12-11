import { Component, OnDestroy, OnInit } from '@angular/core';
import { NotificationsService } from '../../services/notifications.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NotificationDto } from '../../core/dtos/notification.dto';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy{

  count = 0;
  notifications: NotificationDto[] = [];
  showNotif = false;
  private intervalId: any;

  constructor(
    private notificationService: NotificationsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chargerCount();
    // Re-vérifie toutes les 30 secondes
    this.intervalId = setInterval(() => this.chargerCount(), 30000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  chargerCount(): void {
    this.notificationService.compterNonLues().subscribe({
      next: (c) => this.count = c,
      error: () => this.count = 0 // si 403, on n'affiche pas de badge
    });
  }

  toggleNotif(event: Event): void {
    event.stopPropagation();
    this.showNotif = !this.showNotif;
    if (this.showNotif) {
      this.notificationService.getMesNotifications().subscribe({
        next: (list) => this.notifications = list,
        error: (err) => console.error(err)
      });
    }
  }

  // Fermer si on clique ailleurs
  fermerNotif(): void {
    this.showNotif = false;
  }

  ouvrirNotif(notif: NotificationDto): void {
    // 1. Marquer comme lue
    this.notificationService.marquerCommeLue(notif.id).subscribe({
      next: () => {
        this.chargerCount();
        this.showNotif = false;
        // 2. Aller sur la tâche
        this.router.navigate(['/taches', notif.tacheId]);
      }
    });
  }

  toutLire(): void {
    this.notificationService.toutMarquerCommeLu().subscribe({
      next: () => {
        this.count = 0;
        this.notifications = this.notifications.map(n => ({ ...n, lue: true }));
      }
    });
  }

  // Pour afficher "il y a 5 min" ou date
  formatDate(date: string): string {
    return new Date(date).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

}
