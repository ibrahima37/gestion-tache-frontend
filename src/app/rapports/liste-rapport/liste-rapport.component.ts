import { afterNextRender, Component, OnInit } from '@angular/core';
import { RapportResponseDto } from '../../core/dtos/rapport.dto';
import { RapportService } from '../../services/rapport.service';
import { StatutRapport } from '../../core/enums/statut-rapport.enum';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-liste-rapport',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './liste-rapport.component.html',
  styleUrls: ['./liste-rapport.component.scss']
})
export class ListeRapportComponent{

  rapports: RapportResponseDto[] = [];
  rapportsFiltres: RapportResponseDto[] = [];
  statutRapport = StatutRapport;
  statuts = Object.values(StatutRapport);

  signatureSelectionnee: RapportResponseDto | null = null;

  filtreUtilisateur = '';
  filtreStatut = '';

  pageActuelle = 1;
  parPage = 5;

  constructor(private rapportService: RapportService) {
    afterNextRender(() => {
      this.chargerRapports();
    });
  }

  chargerRapports(): void {
    this.rapportService.getAll().subscribe({
      next: (res) => {
        this.rapports = res;
        this.rapportsFiltres = [...res];
      },
      error: (err) => console.error('Erreur chargement rapports', err)
    });
  }

  filtrer(): void {
    const recherche = this.filtreUtilisateur.trim().toLowerCase();

    this.rapportsFiltres = this.rapports.filter(r => {
      const auteur = `${r.auteurPrenom ?? ''} ${r.auteurNom ?? ''}`.toLowerCase();

      const matchUser = !recherche || auteur.includes(recherche);
      const matchStatut = !this.filtreStatut || r.statut === this.filtreStatut;

      return matchUser && matchStatut;
    });

    this.pageActuelle = 1;
  }

  resetFiltres(): void {
    this.filtreUtilisateur = '';
    this.filtreStatut = '';
    this.filtrer();
  }

  // ===== PAGINATION =====
  get totalPages(): number {
    return Math.ceil(this.rapportsFiltres.length / this.parPage);
  }

  get rapportsPaginees(): RapportResponseDto[] {
    const debut = (this.pageActuelle - 1) * this.parPage;
    return this.rapportsFiltres.slice(debut, debut + this.parPage);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  changerPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.pageActuelle = page;
  }

  // ✅ NOUVEAU : Remplace tous les ?.startsWith dans le HTML
  isImageSignature(signature: string | null | undefined): boolean {
    return !!signature && signature.startsWith('data:image');
  }

  isTexteSignature(signature: string | null | undefined): boolean {
    return !!signature && !signature.startsWith('data:image');
  }

  ouvrirSignature(rapport: RapportResponseDto): void {
    this.signatureSelectionnee = rapport;
  }

  fermerSignature(): void {
    this.signatureSelectionnee = null;
  }

  valider(rapport: RapportResponseDto, retour: string = '') {
    this.rapportService.modifierStatut(rapport.id, { 
      statut: this.statutRapport.VALIDE,
      retourAdmin: retour.trim() || rapport.retourAdmin || 'Rapport validé'
     }).subscribe({
      next: (updated) => {
        rapport.statut = updated.statut;
        rapport.dateValidation = updated.dateValidation;
        rapport.retourAdmin = updated.retourAdmin;
        this.filtrer();
      },
      error: (err) => console.error('Erreur validation', err)
    });
  }

  demanderCorrection(rapport: RapportResponseDto, retour: string) {
    if (!retour.trim()) {
      alert('Écris un retour pour expliquer ce qu’il faut corriger.');
      return;
    }
    this.rapportService.modifierStatut(rapport.id, {
      statut: StatutRapport.A_CORRIGER,
      retourAdmin: retour.trim()
    }).subscribe({
      next: (updated) => {
        rapport.statut = updated.statut;
        rapport.retourAdmin = updated.retourAdmin;
        rapport.dateValidation = updated.dateValidation;
        this.filtrer();
      },
      error: (err) => console.error('Erreur correction', err)
    });
  }
}