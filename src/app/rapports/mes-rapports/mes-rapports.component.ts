import { Component, OnInit } from '@angular/core';
import { RapportResponseDto } from '../../core/dtos/rapport.dto';
import { RapportService } from '../../services/rapport.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { StatutRapport } from '../../core/enums/statut-rapport.enum';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-mes-rapports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mes-rapports.component.html',
  styleUrls: ['./mes-rapports.component.scss']
})
export class MesRapportsComponent implements OnInit{

  mesRapports: RapportResponseDto[] = [];
  rapportEnCoursModification: RapportResponseDto | null = null;
  titreModifie = '';
  contenuModifie = '';
  statutRapport = StatutRapport;

  signatureSelectionnee: RapportResponseDto | null = null;

  constructor(
    private rapportService: RapportService,
    private sanitizer: DomSanitizer
  ){}

  ngOnInit(): void {
    this.chargerMesRapports();
  }

  getSignatureSafe(signature: string | null | undefined): SafeUrl | null {
    if (!signature || !signature.startsWith('data:image')) return null;
    return this.sanitizer.bypassSecurityTrustUrl(signature);
  }

  ouvrirSignature(rapport: RapportResponseDto): void {
    this.signatureSelectionnee = rapport;
  }

  fermerSignature(): void {
    this.signatureSelectionnee = null;
  }

  chargerMesRapports(){
    this.rapportService.listerMesRapports().subscribe(
      {
      next: (data) => {
        // ✅ 2. On convertit UNE FOIS la signature en SafeUrl
        this.mesRapports = data.map(r => ({
          ...r,
          signatureSafe: r.signature && r.signature.startsWith('data:image')
            ? this.sanitizer.bypassSecurityTrustUrl(r.signature)
            : null
        }));
        console.log('Rapports chargés:', this.mesRapports);
      },
      error: (err) => console.error(err)
    }); 
  }

  ouvrirModification(rapport: RapportResponseDto){
    this.rapportEnCoursModification = rapport;
    this.titreModifie = rapport.titre;
    this.contenuModifie = rapport.contenu;
  }

  annulerModification(){
    this.rapportEnCoursModification = null;
  }

  enregistreModification(){
    if(!this.rapportEnCoursModification) return;

    this.rapportService.modifierRapport(this.rapportEnCoursModification.id, {
      titre: this.titreModifie,
      contenu: this.contenuModifie,
      tacheId: this.rapportEnCoursModification.tacheId
    }).subscribe({
      next: (updated) => {
        const index = this.mesRapports.findIndex(r => r.id === updated.id);
        if(index !== -1) this.mesRapports[index] = updated;
        this.annulerModification();
        alert('Rapport renvoyé à l\'admin pour validation');
      },
      error: (err) => alert(err.error?.errorMessage || 'Impossible de modifier ce rapport')
    });
  }

}
