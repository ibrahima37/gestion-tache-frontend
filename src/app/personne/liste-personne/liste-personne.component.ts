import { Component, OnInit, Output, EventEmitter, PLATFORM_ID, Inject } from '@angular/core';
import { PersonneDto } from '../../core/dtos/personne.dto';
import { PersonneService } from '../../services/personne.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-liste-personne',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './liste-personne.component.html',
  styleUrl: './liste-personne.component.scss'
})
export class ListePersonneComponent implements OnInit{

  showConfirm = false;
  personneAsupprimer: PersonneDto | null = null;

  selectedPersonneId: string | null = null;

  personneSelectionnee: PersonneDto | null = null;

  personnes: PersonneDto[] = [];
  @Output() personneSelected = new EventEmitter<string>();

  successMessage: string | null = null;
  errorMessage: string | null = null;

  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private personneService: PersonneService
  ) {this.isBrowser = isPlatformBrowser(platformId);}

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.listerPersonnes();
  }

  listerPersonnes() {
    this.personneService.listerPersonnes().subscribe({
      next: (data) => {
        this.personnes = data;
      },
      error: (err) => console.error('Erreur chargement personnes', err)
    });
  }

  voirPersonne(personne: PersonneDto) {
    this.personneSelectionnee = personne;
    this.selectedPersonneId = personne.id;
    // ici tu ouvres ta modale détail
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
}