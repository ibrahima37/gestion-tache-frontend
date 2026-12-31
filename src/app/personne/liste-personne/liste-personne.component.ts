import { Component, OnInit, Output, EventEmitter, PLATFORM_ID, Inject, afterNextRender } from '@angular/core';
import { PersonneDto } from '../../core/dtos/personne.dto';
import { PersonneService } from '../../services/personne.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-liste-personne',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './liste-personne.component.html',
  styleUrl: './liste-personne.component.scss'
})
export class ListePersonneComponent{

  showConfirm = false;
  personneAsupprimer: PersonneDto | null = null;

  selectedPersonneId: string | null = null;

  personneSelectionnee: PersonneDto | null = null;

  personnes: PersonneDto[] = [];
  userFiltres: PersonneDto[] = [];
  @Output() personneSelected = new EventEmitter<string>();

  successMessage: string | null = null;
  errorMessage: string | null = null;

  filtreUtilisateur = '';
  filtreDate = '';

  pageActuelle = 1;
  parPage = 5;

  constructor(
    private personneService: PersonneService) {
      afterNextRender(() => {
        this.listerPersonnes();
    });
  }

  listerPersonnes() {
    this.personneService.listerPersonnes().subscribe({
      next: (data) => {
        console.log('DATA REÇUE :', data);
        console.log('EST UN TABLEAU ?', Array.isArray(data));
        this.personnes = data;
        this.filtrer();
        console.log('FILTRÉES :', this.userFiltres.length);
      },
      error: (err) => {
        console.error('Erreur chargement personnes', err);
        this.errorMessage = 'Erreur ' + err.status + ' lors du chargement';
      }
    });
  }

  voirPersonne(personne: PersonneDto) {
    this.personneSelectionnee = personne;
    this.selectedPersonneId = personne.id;
  }

  selectedPersonne(id: string | undefined) {
    if(!id) return;
    this.personneSelected.emit(id);
  }

  modifierStatut(personne: PersonneDto) {
    const nouveauStatut = !personne.statut;

    this.personneService.changerStatut(personne.id, nouveauStatut).subscribe({
      next: (personneMiseAJour) => {
        const index = this.personnes.findIndex(p => p.id === personneMiseAJour.id);
        if (index !== -1) {
          this.personnes[index] = personneMiseAJour;
        }
        const indexFiltre = this.userFiltres.findIndex(p => p.id === personneMiseAJour.id);
        if (indexFiltre !== -1) {
          this.userFiltres[indexFiltre] = personneMiseAJour;
        }

        this.successMessage = personneMiseAJour.statut 
          ? 'Personne réactivée !' 
          : 'Personne désactivée !';
      },
      error: (err: HttpErrorResponse) => {
        console.error('Erreur changement statut', err);
        this.errorMessage = 'Erreur lors du changement de statut';
      }
    });
  }

  demanderSuppression(personne: PersonneDto) {
    this.personneAsupprimer = personne;
    this.showConfirm = true;
  }

  filtrer(): void {
    const recherche = this.filtreUtilisateur?.trim().toLowerCase() ?? '';

    this.userFiltres = this.personnes.filter(p => {
      const matchUser = !recherche ||
        p.email?.toLowerCase().includes(recherche) ||
        p.nom?.toLowerCase().includes(recherche) ||
        p.prenoms?.toLowerCase().includes(recherche) ||
        `${p.prenoms ?? ''} ${p.nom ?? ''}`.toLowerCase().includes(recherche);

      const matchDate = !this.filtreDate ||
        this.formatDate(p.dateCreation) === this.filtreDate;

      return matchUser && matchDate;
    });

    this.pageActuelle = 1;
  }

  private formatDate(date: Date | string | null | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';

    const annee = d.getFullYear();
    const mois = String(d.getMonth() + 1).padStart(2, '0');
    const jour = String(d.getDate()).padStart(2, '0');
    return `${annee}-${mois}-${jour}`;
  }

  resetFiltres(): void {
    this.filtreUtilisateur = '';
    this.filtreDate = '';
    this.filtrer();
  }
  
  get totalPages(): number {
    return Math.ceil(this.userFiltres.length / this.parPage);
  }
    
  get personnesPaginees(): PersonneDto[] {
    const debut = (this.pageActuelle - 1) * this.parPage;
    return this.userFiltres.slice(debut, debut + this.parPage);
  }
  
  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
  
  changerPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.pageActuelle = page;
  }
}