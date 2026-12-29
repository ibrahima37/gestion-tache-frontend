import { Component, OnInit } from '@angular/core';
import { AuditLog } from '../../core/models/audit-log.model';
import { AuditService } from '../../services/audit.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit-log.component.html',
  styleUrls: ['./audit-log.component.scss']
})
export class AuditLogComponent implements OnInit{

  logs: AuditLog[] = [];
  logsFiltres: AuditLog[] = [];
  loading = true;

  // Filtres
  filtreUtilisateur = '';
  filtreAction = '';
  filtreDate = '';

  pageActuelle = 1;
  parPage = 5;

  actionsDisponibles: string[] = [];

  constructor(private auditService: AuditService) {}

  ngOnInit(): void {
    this.auditService.listerAudits().subscribe({
      next: (data) => {
        this.logs = data.sort((a, b) => new Date(b.dateAction).getTime() - new Date(a.dateAction).getTime());
        this.logsFiltres = [...this.logs];
        this.actionsDisponibles = [...new Set(data.map(l => l.action))].sort();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur audit', err);
        this.loading = false;
      }
    });
  }

  filtrer(): void {
    this.logsFiltres = this.logs.filter(l => {
      const matchUser = !this.filtreUtilisateur ||
        l.email?.toLowerCase().includes(this.filtreUtilisateur.toLowerCase()) ||
        l.nomComplet?.toLowerCase().includes(this.filtreUtilisateur.toLowerCase());
      const matchAction = !this.filtreAction || l.action === this.filtreAction;
      const matchDate = !this.filtreDate || l.dateAction?.startsWith(this.filtreDate);
      return matchUser && matchAction && matchDate;
    });
    this.pageActuelle = 1;
  }

  resetFiltres(): void {
    this.filtreUtilisateur = '';
    this.filtreAction = '';
    this.filtreDate = '';
    this.filtrer();
  }

  getBadgeClass(action: string): string {
    if (!action) return 'bg-secondary';
    if (action === 'CONNEXION') return 'bg-success';
    if (action === 'DECONNEXION') return 'bg-secondary';
    if (action.includes('RAPPORT')) return 'bg-info text-dark';
    if (action.includes('SUPPRIMER')) return 'bg-danger';
    if (action.includes('CREER')) return 'bg-primary';
    if (action.includes('MODIFIER') || action.includes('VALIDER')) return 'bg-warning text-dark';
    if (action.includes('DESACTIVER') || action.includes('A_CORRIGER')) return 'bg-danger';
    return 'bg-info text-dark';
  }

  formatDuree(minutes: number | null): string {
    if (minutes == null) return '-';
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}min`;
  }

  // Nombre de personnes connectées en ce moment = CONNEXION sans DECONNEXION
  get connectesEnCeMoment(): number {
    const ids = new Set(this.logs.filter(l => l.action === 'CONNEXION' && !l.heureDeconnexion).map(l => l.personneId));
    return ids.size;
  }

  estDeconnecte(log: AuditLog): boolean {
    if (!log.heureDeconnexion) return false;
    return new Date(log.heureDeconnexion).getTime() <= new Date().getTime();
  }

  estEnLigne(log: AuditLog): boolean {
    return log.action === 'CONNEXION' && !this.estDeconnecte(log);
  }

  /*ajout
  get logFiltrees(): AuditLog[] {
    return this.logs.filter(t => {
      if (this.filtreAction) return false;
      // 5. Filtre priorité = ton "Etat" ?
      if (this.filtreUtilisateur) return false;
      // 6. Recherche texte
      if (this.filtreDate) return false;
      return true;
    });
  }*/

  get totalPages(): number {
    return Math.ceil(this.logsFiltres.length / this.parPage);
  }
  
  get logsPaginees(): AuditLog[] {
    const debut = (this.pageActuelle - 1) * this.parPage;
    return this.logsFiltres.slice(debut, debut + this.parPage);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  changerPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.pageActuelle = page;
  }

}
