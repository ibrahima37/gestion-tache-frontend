import { Component, EventEmitter, Inject, Input, OnInit, Output, PLATFORM_ID } from '@angular/core';
import { ProfilDto } from '../../core/dtos/profil.dto';
import { ProfileService } from '../../services/profile.service';
import { RouterLink } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PersonneDto } from '../../core/dtos/personne.dto';
import { PersonneService } from '../../services/personne.service';

@Component({
  selector: 'app-liste-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './liste-profile.component.html',
  styleUrl: './liste-profile.component.scss'
})
export class ListeProfileComponent implements OnInit{

  @Input() personneId: string | null = null;
  @Output() profileSelected = new EventEmitter<string>();
  
  profiles: ProfilDto[] = [];
  personnes: PersonneDto[] = [];

  showConfirm = false;
  profileAsupprimer: ProfilDto | null = null;

  profileAAttribuer: ProfilDto | null = null;
  personneSelectionnee: string = '';

  successMessage: string | null = null;
  errorMessage: string | null = null;

  private isBrowser: boolean;
  
  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private profileService: ProfileService, 
    private personneService: PersonneService
  ){this.isBrowser = isPlatformBrowser(platformId);}
  
  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.listerProfiles();
    this.listerPersonnes();
  }
  
  listerProfiles() {
    this.profileService.listerProfils().subscribe({
      next: (data) => {
        this.profiles = data;
      },
      error: (err) => console.error('Erreur chargement catégories', err)
    });
  }

  listerPersonnes() {
    this.personneService.listerPersonnes().subscribe({
      next: (data) => this.personnes = data,
      error: (err) => console.error('Erreur chargement personnes', err)
    });
  }

  chargerPersonne() {
    if (!this.personneId) return;
    this.listerProfiles();
  }
  
  selectProfile(id: string | undefined) {
    if(!id) return;
    this.profileSelected.emit(id);
  }
  
  demanderSuppression(profil: ProfilDto) {
    this.profileAsupprimer = profil;
    this.showConfirm = true;
  }
  
  annulerSuppression() {
    this.showConfirm = false;
    this.profileAsupprimer = null;
  }
  
  confirmerSuppression() {
    if (!this.profileAsupprimer?.id) return;
  
    const idASupprimer = this.profileAsupprimer.id;
  
    this.profileService.supprimerProfil(idASupprimer).subscribe({
      next: () => {
        this.profiles = this.profiles.filter(p => p.id !== this.profileAsupprimer!.id);
        this.annulerSuppression();
      },
      error: (err) => console.error('Erreur suppression', err)
    });
  }
  
  supprimer(id: string | undefined) {
    if(!id) return;
    this.profileService.supprimerProfil(id).subscribe({
      next: () => {
        this.profiles = this.profiles.filter(c => c.id !== id);
      },
      error: (err) => console.error('Erreur suppression', err)
    });
  }

  ouvrirModalAttribution(profile: ProfilDto) {
    this.profileAAttribuer = profile;
    this.personneSelectionnee = this.personneId ?? ''; 
  }
    
  fermerModalAttribution() {
    this.profileAAttribuer = null;
    this.personneSelectionnee = '';
  }

  confirmerAttribution() {
    if (!this.profileAAttribuer?.id || !this.personneSelectionnee){
      alert('Veuillez choisir une personne');
      return;
    } 
    const profileId = this.profileAAttribuer.id;
    const personneId = this.personneSelectionnee;

    this.profileService.attribuerProfilAUnePersonne(profileId, personneId)
      .subscribe({
        next: () => {
          this.successMessage = 'Profil attribué avec succès !';
          this.fermerModalAttribution();
          this.chargerPersonne();
        },
        error: (err) => {
          console.error('Erreur attribution', err);
          this.errorMessage = 'Erreur lors de l\'attribution';
        }
    });
  }

  onToggleProfil(id: string, event: any) {
    if (!this.personneId) {
      alert('Aucune personne sélectionnée');
      return;
    }

    if (event.target.checked) {
      this.profileService.attribuerProfilAUnePersonne(id, this.personneId).subscribe({
        next: () => this.chargerPersonne(),
        error: (err) => console.error(err)
      });
    } else {
      this.profileService.retirerProfilDunePersonne(id, this.personneId).subscribe({
        next: () => this.chargerPersonne(),
        error: (err) => console.error(err)
      });
    }
  }
}