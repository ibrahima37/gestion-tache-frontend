import { Component, Input, OnInit, Output, EventEmitter, SimpleChanges, PLATFORM_ID, Inject } from '@angular/core';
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

@Component({
  selector: 'app-liste-tache',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './liste-tache.component.html',
  styleUrls: ['./liste-tache.component.scss']
})
export class ListeTacheComponent implements OnInit{

  @Input() personneId: string | null = null;

  showConfirm = false;
  tacheASupprimer: TacheDto | null = null;
  
  @Output() tacheSelected = new EventEmitter<string>();

  taches: TacheDto[] = [];
  personne: PersonneDto[] = [];
  isLoading = false;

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

  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private tacheService: TacheService,
    private personneService: PersonneService
  ){ this.isBrowser = isPlatformBrowser(platformId);}

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.listerTaches();
    this.chargerUtilisateurs();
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

  choisirStatut(statut: Statut) {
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
}