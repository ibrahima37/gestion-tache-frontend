import { Component, Input, OnInit, Output, EventEmitter, SimpleChanges, PLATFORM_ID, Inject, afterNextRender } from '@angular/core';
import { TacheDto } from '../../core/dtos/tache.dto';
import { TacheService } from '../../services/tache.service';
import { Statut } from '../../core/enums/statut.enum';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PersonneDto } from '../../core/dtos/personne.dto';
import { TypeTache } from '../../core/enums/type-tache.enum';
import { Priorite } from '../../core/enums/priorite.enum';
import { PersonneService } from '../../services/personne.service';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TokenServiceService } from '../../services/token-service.service';

@Component({
  selector: 'app-liste-tache',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './liste-tache.component.html',
  styleUrls: ['./liste-tache.component.scss']
})
export class ListeTacheComponent {

  @Input() personneId: string | null = null;

  showConfirm = false;
  tacheASupprimer: TacheDto | null = null;
  
  @Output() tacheSelected = new EventEmitter<string>();

  taches: TacheDto[] = [];
  personne: PersonneDto[] = [];
  isLoading = false;
  loading = true;
  error = '';
  prenoms = '';

  statutSelectionne: Statut | null = null;
  statut = Statut;
  typeTache = TypeTache;
  statuts: Statut[] = Object.values(this.statut) as Statut[];

  // Pour les selects
  typeTaches = Object.values(TypeTache) as TypeTache[];
  priorites = Object.values(Priorite) as Priorite[];

  tacheAAttribuer: TacheDto | null = null;
  personneSelectionnee: string = '';

  // Pour la modale de ré-attribution
  tacheAReattribuer: TacheDto | null = null;
  personneSelectionneeId: string = '';

  // FILTRES
  filtreUtilisateur: string = ''; // '' = Tous
  filtreStatut: string = '';
  filtreType: string = '';
  filtrePriorite: string = '';
  recherche: string = '';

  pageActuelle = 1;
  parPage = 5;

  //private isBrowser: boolean;

  today = new Date();
  nomUtilisateur = '';
  periode: 2 | 6 | 12 = 6;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private tacheService: TacheService,
    private personneService: PersonneService,
    private tokenService: TokenServiceService,
  ){ 
    afterNextRender(() => {
      this.initialiser();
    });
  }

  private initialiser(): void{
    const user = this.tokenService.getUser();
    this.prenoms = user?.prenoms ?? '';
    this.personneId = user?.personneId;

    if (!this.personneId) {
      this.error = 'Utilisateur non connecté';
      this.loading = false;
      return;
    }

    this.nomUtilisateur = this.tokenService.getPrenomNom();

    if (!this.nomUtilisateur) {
      this.personneService.personneConnecter().subscribe({
        next: (p) => this.nomUtilisateur = `${p.prenoms ?? ''} ${p.nom ?? ''}`.trim(),
        error: () => this.nomUtilisateur = ''
      });
    }

    this.listerTaches();
    this.chargerUtilisateurs();
  }
    

  /*ngOnInit(): void {
    if (!this.isBrowser) return;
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
      this.personneService.personneConnecter().subscribe({
        next: (p) => this.nomUtilisateur = `${p.prenoms ?? ''} ${p.nom ?? ''}`.trim(),
        error: () => this.nomUtilisateur = ''
      });
    }

    this.listerTaches();
    this.chargerUtilisateurs();
  }*/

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

  selectTache(id: string | undefined) {
    if(!id) return;
    this.tacheSelected.emit(id);
  }
  
  demanderSuppression(tache: TacheDto) {
    this.tacheASupprimer = tache;
    this.showConfirm = true;
  }

  annulerSuppression() {
    this.showConfirm = false;
    this.tacheASupprimer = null;
  }

  confirmerSuppression() {
    if (!this.tacheASupprimer?.id) return;

    const idASupprimer = this.tacheASupprimer.id;

    this.tacheService.supprimerTache(idASupprimer).subscribe({
      next: () => {
        this.taches = this.taches.filter(t => t.id !== this.tacheASupprimer!.id);
        this.annulerSuppression();
      },
      error: (err) => console.error('Erreur suppression', err)
    });
  }

  chargerUtilisateurs() {
    this.personneService.listerPersonnes().subscribe({
      next: (data) => this.personne = data,
      error: (err) => console.error('Erreur utilisateurs', err)
    });
  }

  listerTaches(): void{
    this.tacheService.listerTaches().subscribe({
      next: (data) => {
        this.taches = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false
        console.error('Erreur lors de la recuperation des taches', err)
      }
    });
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
    this.filtreUtilisateur = '';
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
      // 2. Filtre utilisateur
      if (this.filtreUtilisateur && t.assignedId !== this.filtreUtilisateur && (t as any).personneId !== this.filtreUtilisateur) return false;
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

  // Pour afficher le nom de l'utilisateur dans le tableau
  getNomUtilisateur(t: TacheDto): string {
    if (!t.assignedId) return '-';
    const p = this.personne.find(x => x.id === t.assignedId);
    return p ? `${p.prenoms} ${p.nom}` : t.assignedId;
  }

  ouvrirModalAttribution(tache: TacheDto) {
    this.tacheAAttribuer = tache;
    this.personneSelectionnee = tache.assignedId ?? ''; 
  }

  fermerModalAttribution() {
    this.tacheAAttribuer = null;
    this.personneSelectionnee = '';
  }

  confirmerAttribution() {
    if (!this.tacheAAttribuer?.id || !this.personneSelectionnee){
      alert('Veuillez choisir une personne');
      return;
    } 
    const tacheId = this.tacheAAttribuer.id;

    this.tacheService.attribuerTache(tacheId, this.personneSelectionnee)
      .subscribe({
        next: (tacheMiseAJour) => {
          const index = this.taches.findIndex(t => t.id === tacheMiseAJour.id);
          if (index !== -1) {
            this.taches[index] = tacheMiseAJour;
          }
          this.fermerModalAttribution();
          alert('Tâche attribuée avec succès ✅');
        },
        error: (err) => {
          console.error('Erreur attribution', err);
          alert('Erreur lors de l\'attribution');
        }
    });
  }

  peutReattribuer(t: TacheDto): boolean {
    return t.statut === Statut.REJETEE
        && t.typeTache === TypeTache.ATTRIBUEE;
  }

  ouvrirReattribution(t: TacheDto): void {
    if (!this.peutReattribuer(t)) return;
    this.tacheAReattribuer = t;
    this.personneSelectionneeId = '';
  }

  fermerReattribution(): void {
    this.tacheAReattribuer = null;
    this.personneSelectionneeId = '';
  }

  confirmerReattribution(): void {
    if (!this.tacheAReattribuer?.id || !this.personneSelectionneeId) return;

    // Pas au même utilisateur qui l'a rejetée
    if (this.personneSelectionneeId === this.tacheAReattribuer.assignedId) {
      alert('Choisissez un autre utilisateur, celui-ci a déjà rejeté la tâche.');
      return;
    }

    this.tacheService.reattribuerTache(
      this.tacheAReattribuer.id,
      this.personneSelectionneeId
    ).subscribe({
      next: (updated) => {
        const index = this.taches.findIndex(x => x.id === updated.id);
        if (index !== -1) this.taches[index] = updated;
        this.fermerReattribution();
      },
      error: (err) => {
        alert(err.error?.message ?? 'Impossible de ré-attribuer la tâche');
        console.error(err);
      }
    });
  }

  peutSupprimer(t: TacheDto): boolean {
    return t.typeTache !== TypeTache.ATTRIBUEE
        && t.statut !== Statut.TERMINEE;
  }

  get moisLabels(): string[] {
    const labels: string[] = [];
    const now = new Date();
    for (let i = this.periode - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(d.toLocaleString('fr-FR', { month: 'short' }));
    }
    return labels;
  }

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