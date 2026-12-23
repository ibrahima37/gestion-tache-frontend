import { Component, EventEmitter, Inject, Input, OnInit, Output, PLATFORM_ID } from '@angular/core';
import { TacheDto } from '../../core/dtos/tache.dto';
import { TacheService } from '../../services/tache.service';
import { TokenServiceService } from '../../services/token-service.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TypeTache } from '../../core/enums/type-tache.enum';
import { Statut } from '../../core/enums/statut.enum';
import { PersonneDto } from '../../core/dtos/personne.dto';
import { Priorite } from '../../core/enums/priorite.enum';
import { PersonneService } from '../../services/personne.service';

@Component({
  selector: 'app-mes-taches',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './mes-taches.component.html',
  styleUrls: ['./mes-taches.component.scss']
})
export class MesTachesComponent implements OnInit{

  taches: TacheDto[] = [];
  loading = true;
  error = '';
  prenoms = '';

  personneId: string | null = null;

  @Output() tacheSelected = new EventEmitter<string>();
  
  personne: PersonneDto[] = [];
  isLoading = false;
  
  statutSelectionne: Statut | null = null;
  statut = Statut;
  statuts: Statut[] = Object.values(this.statut) as Statut[];
  
  // Pour les selects
  typeTaches = Object.values(TypeTache) as TypeTache[];
  priorites = Object.values(Priorite) as Priorite[];
  
  // FILTRES
  filtreStatut: string = '';
  filtreType: string = '';
  filtrePriorite: string = '';
  recherche: string = '';
  
  pageActuelle = 1;
  parPage = 5;
  
  private isBrowser: boolean;

  today = new Date();
  nomUtilisateur = '';
  periode: 2 | 6 | 12 = 6;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private tacheService: TacheService,
    private tokenService: TokenServiceService,
    private authService: PersonneService
  ){ this.isBrowser = isPlatformBrowser(platformId);}

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    this.prenoms = user?.prenoms ?? '';

    this.personneId = user?.personneId;

    if (!this.personneId) {
      this.error = 'Utilisateur non connecté';
      this.loading = false;
      return;
    }

    this.nomUtilisateur = this.tokenService.getPrenomNom();

    // 2. Si le token n'a pas le prénom/nom, on appelle le backend
    if (!this.nomUtilisateur) {
      this.authService.personneConnecter().subscribe({
        next: (p) => this.nomUtilisateur = `${p.prenoms ?? ''} ${p.nom ?? ''}`.trim(),
        error: () => this.nomUtilisateur = ''
      });
    }

    this.listerMesTaches();
  }

  getIconStatut(statut: string): string {
    if (statut.includes('COURS')) return 'bi-hourglass-split';
    if (statut.includes('TERMIN')) return 'bi-check-circle-fill';
    if (statut.includes('RETARD')) return 'bi-exclamation-triangle-fill';
    return 'bi-list-task';
  }

  listerMesTaches(): void {
    if (!this.personneId) return;
    this.tacheService.listerTachesParPersonne(this.personneId).subscribe({
      next: (data) => {
        console.log('TÂCHES REÇUES:', data);
        this.taches = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement mes tâches', err);
        this.error = 'Impossible de charger vos tâches';
        this.loading = false;
      }
    });
  }

  selectTache(id: string | undefined) {
    if(!id) return;
    this.tacheSelected.emit(id);
  }
  
  demanderSuppression(tache: TacheDto) {
  }

  compter(statut: Statut): number{
    return this.taches.filter(t => t.statut === statut).length;
  }

  choisirStatut(statut: Statut | null) {
    this.statutSelectionne = this.statutSelectionne === statut ? null : statut;
    this.filtreStatut = this.statutSelectionne ?? '';
    this.pageActuelle = 1;
  }

  resetFiltres() {
    this.filtreStatut = '';
    this.filtreType = '';
    this.filtrePriorite = '';
    this.recherche = '';
    this.statutSelectionne = null;
    this.pageActuelle = 1;
  }

  get tachesFiltrees(): TacheDto[] {
    return this.taches.filter(t => {
      // 1. Carte statut cliquée
      if (this.statutSelectionne && t.statut !== this.statutSelectionne) return false;
      // 3. Filtre statut (select)
      if (this.filtreStatut && t.statut !== this.filtreStatut) return false;
      // 4. Filtre type
      if (this.filtreType && t.typeTache !== this.filtreType) return false;
      // 5. Filtre priorité = ton "Etat" ?
      if (this.filtrePriorite && t.priorite !== this.filtrePriorite) return false;
      // 6. Recherche texte
      if (this.recherche && !t.titre.toLowerCase().includes(this.recherche.toLowerCase())) return false;
      return true;
    });
  }

  get totalPages(): number {
    return Math.ceil(this.tachesFiltrees.length / this.parPage);
  }

  get tachesPaginees(): TacheDto[] {
    const debut = (this.pageActuelle - 1) * this.parPage;
    return this.tachesFiltrees.slice(debut, debut + this.parPage);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  changerPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.pageActuelle = page;
  }

  getNomUtilisateur(t: TacheDto): string {
    if (!t.assignedId) return '-';
    const p = this.personne.find(x => x.id === t.assignedId);
    return p ? `${p.prenoms} ${p.nom}` : t.assignedId;
  }

  // Tableau statistique
  changerPeriode(p: number) {
    this.periode = p as 2 | 6 | 12;
  }

  // Labels : ex: Juil. Août Sept. Oct. Nov. Déc.
  get moisLabels(): string[] {
    const labels: string[] = [];
    const now = new Date();
    for (let i = this.periode - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(d.toLocaleString('fr-FR', { month: 'short' }));
    }
    return labels;
  }

  // Nombre de tâches par mois (par dateDebut)
  get evolutionTaches(): number[] {
    const now = new Date();
    return this.moisLabels.map((_, idx) => {
      const moisCible = new Date(now.getFullYear(), now.getMonth() - (this.periode - 1 - idx), 1);
      return this.taches.filter(t => {
        if (!t.dateDebut) return false;
        const d = new Date(t.dateDebut);
        return d.getFullYear() === moisCible.getFullYear() && d.getMonth() === moisCible.getMonth();
      }).length;
    });
  }

  get maxEvolution(): number {
    return Math.max(...this.evolutionTaches, 1);
  }

  // Taux = TERMINEE / Total sur la période
  get tauxReussite(): number {
    if (this.taches.length === 0) return 0;
    const terminees = this.taches.filter(t => t.statut?.includes('TERMIN')).length;
    return Math.round((terminees / this.taches.length) * 100);
  }

  // ===== PROCHAINES ÉCHÉANCES =====
  get prochainesEcheances() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.taches
      .filter(t => t.dateFin && new Date(t.dateFin) >= today && !t.statut?.includes('TERMINE'))
      .sort((a, b) => new Date(a.dateFin!).getTime() - new Date(b.dateFin!).getTime())
      .slice(0, 5);
  }
}