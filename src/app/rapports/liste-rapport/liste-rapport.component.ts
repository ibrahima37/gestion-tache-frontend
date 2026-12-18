import { Component, OnInit } from '@angular/core';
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
export class ListeRapportComponent implements OnInit{

  rapports: RapportResponseDto[] = [];
  statutRapport = StatutRapport;

  signatureSelectionnee: RapportResponseDto | null = null;

  constructor(private rapportService: RapportService) {}

  ngOnInit() {
    this.rapportService.getAll().subscribe(res => this.rapports = res);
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
      },
      error: (err) => console.error('Erreur correction', err)
    });
  }
}