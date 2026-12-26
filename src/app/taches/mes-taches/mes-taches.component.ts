import { Component, EventEmitter, Inject, Input, OnInit, Output, PLATFORM_ID } from '@angular/core';
import { ModifierStatutTacheDto, TacheDto } from '../../core/dtos/tache.dto';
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

  statutsAutorises(t: TacheDto): Statut[] {
    switch (t.statut) {
      case Statut.EN_ATTENTE:
        return [Statut.EN_ATTENTE, Statut.EN_COURS, Statut.REJETEE];
      case Statut.EN_COURS:
        return [Statut.EN_COURS, Statut.EN_REVISION, Statut.REJETEE];
      case Statut.EN_REVISION:
        return [Statut.EN_REVISION, Statut.EN_COURS];
      default: // TERMINEE, REJETEE
        return [t.statut];
    }
  }

  changerStatut(t: TacheDto, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const nouveauStatut = select.value as Statut;
    const ancienStatut = t.statut;

    if (!t.id || nouveauStatut === ancienStatut) return;

    if (nouveauStatut === Statut.REJETEE &&
        !confirm('Rejeter cette tâche ? Cela signifie que vous ne la comprenez pas ou ne pouvez pas la réaliser.')) {
      select.value = ancienStatut;
      return;
    }

    const dto: ModifierStatutTacheDto = { statut: nouveauStatut };

    this.tacheService.modifierStatut(t.id, dto).subscribe({
      next: (updated) => {
        const index = this.taches.findIndex(x => x.id === updated.id);
        if (index !== -1) this.taches[index] = updated;
      },
      error: (err) => {
        select.value = ancienStatut;
        alert(err.error?.message ?? 'Impossible de modifier le statut');
      }
    });
  }

  getIconStatut(statut: string): string {
    switch (statut) {
      case Statut.EN_ATTENTE: return 'bi-hourglass-split';
      case Statut.EN_COURS: return 'bi-arrow-repeat';
      case Statut.EN_REVISION: return 'bi-eye-fill';
      case Statut.TERMINEE: return 'bi-check-circle-fill';
      case Statut.REJETEE: return 'bi-x-circle-fill';
      default: return 'bi-list-task';
    }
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

  // ===== HISTOGRAMME - Durée des tâches par type =====

  // Durée en jours d'une tâche
  dureeJours(t: any): number {
    if (!t.dateDebut || !t.dateFin) return 0;
    const diff = new Date(t.dateFin).getTime() - new Date(t.dateDebut).getTime();
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  }

  // On crée 8 intervalles (bins) : 0-2j, 2-4j, etc.
  get histogramBins() {
    const durees = this.taches.map(t => this.dureeJours(t));
    const max = Math.max(...durees, 1);
    const nbBins = 8;
    const largeur = Math.ceil(max / nbBins) || 1;

    return Array.from({ length: nbBins }, (_, i) => {
      const min = i * largeur;
      const maxBin = min + largeur;
      // Compte par statut dans ce bin
      const parStatut: Record<string, number> = {};
      this.statuts.forEach(s => {
        parStatut[s] = this.taches.filter(t =>
          t.statut === s && this.dureeJours(t) >= min && this.dureeJours(t) < maxBin
        ).length;
      });
      return { label: `${min}-${maxBin}j`, min, max: maxBin, parStatut };
    });
  }

  get maxHistogram(): number {
    return Math.max(...this.histogramBins.flatMap(b => Object.values(b.parStatut)), 1);
  }

  // Couleur par type - comme ton image A = bleu, B = rouge
  couleurStatut(statut: Statut): string {
    const couleurs: Record<Statut, string> = {
      [Statut.EN_ATTENTE]: '#f2a007',   // orange
      [Statut.EN_COURS]: '#2e86de',     // bleu
      [Statut.EN_REVISION]: '#8e44ad',  // violet
      [Statut.TERMINEE]: '#0e7c7b',     // teal / vert
      [Statut.REJETEE]: '#e74c3c',      // rouge
    };
    return couleurs[statut] || '#6b7a8a';
  }

  couleurType(type: TypeTache): string {
    // Pour tes 2 vrais types, au cas où tu t'en sers ailleurs
    return type === TypeTache.ATTRIBUEE ? '#2e86de' : '#0e7c7b';
  }

  // Moyenne + Ecart-type pour la courbe normale (comme ton image)
  get statsHistogram() {
    const durees = this.taches.map(t => this.dureeJours(t));
    if (durees.length === 0) return { moyenne: 0, ecart: 0 };
    const moyenne = durees.reduce((a, b) => a + b, 0) / durees.length;
    const variance = durees.reduce((a, b) => a + Math.pow(b - moyenne, 2), 0) / durees.length;
    return { moyenne: Math.round(moyenne * 10) / 10, ecart: Math.round(Math.sqrt(variance) * 10) / 10 };
  }

  // Courbe normale réelle, calculée depuis moyenne + écart-type
  get courbeNormalePath(): string {
    const bins = this.histogramBins;
    if (this.taches.length === 0 || bins.length === 0) return '';

    const { moyenne, ecart } = this.statsHistogram;
    const sigma = Math.max(ecart, 0.5); // évite la division par 0 si toutes les durées sont égales

    const xMax = bins[bins.length - 1].max;      // fin de la dernière tranche, ex: 16j
    const largeurBin = bins[0].max - bins[0].min; // ex: 2j
    const n = this.taches.length;

    const points: string[] = [];
    const nbPoints = 100;

    for (let i = 0; i <= nbPoints; i++) {
      const x = (i / nbPoints) * xMax; // durée en jours

      // Densité de la loi normale : f(x)
      const densite = (1 / (sigma * Math.sqrt(2 * Math.PI)))
        * Math.exp(-Math.pow(x - moyenne, 2) / (2 * sigma * sigma));

      // Convertie en nombre de tâches attendu dans une tranche
      const effectifAttendu = densite * n * largeurBin;

      // Même échelle que les barres : maxHistogram = 100% de hauteur
      const hauteurPct = (effectifAttendu / this.maxHistogram) * 100;

      const svgX = (x / xMax) * 100;
      const svgY = 100 - Math.min(hauteurPct, 100); // SVG : y=0 en haut, y=100 en bas

      points.push(`${i === 0 ? 'M' : 'L'}${svgX.toFixed(2)},${svgY.toFixed(2)}`);
    }

    return points.join(' ');
  }
}