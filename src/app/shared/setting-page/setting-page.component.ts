import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ProfilDto } from '../../core/dtos/profil.dto';
import { ProfileService } from '../../services/profile.service';
import { PersonneService } from '../../services/personne.service';
import { forkJoin } from 'rxjs';
import { DroitService } from '../../services/droit.service';
import { DroitRequestDto, DroitResponseDto } from '../../core/dtos/droit.dto';
import { FormsModule } from '@angular/forms';

interface DroitAffichage {
  code: string;
  label: string;
  isNouveau?: boolean;
}

interface GroupeDroits {
  titre: string;
  icon: string;
  droits: DroitAffichage[];
}

@Component({
  selector: 'app-setting-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './setting-page.component.html',
  styleUrls: ['./setting-page.component.scss']
})
export class SettingPageComponent implements OnInit{

  constructor(
    private profileService: ProfileService,
    private droitService: DroitService,
    public authService: PersonneService
  ) {}

  profiles: ProfilDto[] = [];
  isLoading = false;
  isSaving = false;
  message = '';
  messageError = false;

  // ✅ Modale ajout droit
  showModalAjout = false;
  isCreatingDroit = false;
  nouveauDroit: DroitRequestDto = { code: '', libelle: '' };
  erreurCreation = '';

  droitsGroupes: GroupeDroits[] = [];
  tousLesDroits: DroitAffichage[] = [];

  // ✅ Groupes de base - labels en dur, codes venant du back
  private groupesBase: GroupeDroits[] = [
    { titre: 'Tâches', icon: 'bi-list-task', droits: [
      { code: 'VOIR_TOUTES_TACHES', label: 'Voir toutes les tâches' },
      { code: 'VOIR_MES_TACHES', label: 'Voir seulement mes tâches' },
      { code: 'CREER_TACHE', label: 'Créer une tâche' },
      { code: 'MODIFIER_TOUTES_TACHES', label: 'Modifier TOUTES les tâches' },
      { code: 'MODIFIER_MES_TACHES_CREES', label: 'Modifier seulement les tâches que j’ai créées' },
      { code: 'MODIFIER_STATUT_TACHES_ASSIGNEES', label: 'Changer le statut des tâches qui me sont assignées' },
      { code: 'SUPPRIMER_TACHE', label: 'Supprimer une tâche' },
      { code: 'ATTRIBUER_TACHE', label: 'Attribuer une tâche' },
    ]},
    { titre: 'Personnes & Profils', icon: 'bi-people', droits: [
      { code: 'GERER_PERSONNES', label: 'Gérer les personnes' },
      { code: 'ATTRIBUER_PROFIL', label: 'Attribuer un profil à un utilisateur' },
      { code: 'GERER_PROFILS', label: 'Créer / Modifier un profil' },
      { code: 'DESACTIVER_PERSONNE', label: 'Rendre une personne inactive (ADMIN)' },
      { code: 'REACTIVER_PERSONNE', label: 'Réactiver une personne (ADMIN)' },
    ]},
    { titre: 'Autres', icon: 'bi-eye', droits: [
      { code: 'VOIR_STATISTIQUES', label: 'Voir les statistiques' },
      { code: 'GERER_CATEGORIES', label: 'Gérer les catégories' },
      { code: 'GERER_SETTINGS', label: 'Accéder aux paramètres' },
    ]},
  ];

  ngOnInit(): void {
    this.chargerTout();
  }

  // Découpe un tableau en petits paquets de 5
  chunkDroits(droits: any[], taille: number = 5): any[][] {
    const result: any[][] = [];
    for (let i = 0; i < droits.length; i += taille) {
      result.push(droits.slice(i, i + taille));
    }
    return result;
  }

  // ✅ On charge droits + profils en même temps
  chargerTout() {
    this.isLoading = true;
    forkJoin({
      droits: this.droitService.lister(),
      profils: this.profileService.listerProfils()
    }).subscribe({
      next: ({ droits, profils }) => {
        this.construireGroupes(droits);
        this.profiles = profils.map(p => ({ ...p, droits: p.droits ?? [] }));
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  // ✅ Construit les groupes depuis le back + garde tes labels
  private construireGroupes(droitsBack: DroitResponseDto[]) {
    // On clone les groupes de base
    this.droitsGroupes = this.groupesBase.map(g => ({
      ...g,
      droits: [...g.droits]
    }));

    const codesConnus = new Set(this.droitsGroupes.flatMap(g => g.droits.map(d => d.code)));

    // ✅ Les droits du back qui ne sont pas dans tes groupes de base -> groupe "Nouveaux droits"
    const nouveaux = droitsBack.filter(d => !codesConnus.has(d.code));
    if (nouveaux.length > 0) {
      this.droitsGroupes.push({
        titre: 'Nouveaux droits',
        icon: 'bi-stars',
        droits: nouveaux.map(d => ({
          code: d.code,
          label: d.libelle || d.code,
          isNouveau: true
        }))
      });
    }

    // ✅ On met à jour aussi les libellés si le back en a un meilleur
    this.droitsGroupes.forEach(g => {
      g.droits.forEach(d => {
        const found = droitsBack.find(x => x.code === d.code);
        if (found?.libelle) d.label = found.libelle;
      });
    });

    // ✅ On ne garde que les droits qui existent vraiment en BDD (si tu en supprimes un en BDD, il disparaît du front)
    this.droitsGroupes.forEach(g => {
      g.droits = g.droits.filter(d => droitsBack.some(x => x.code === d.code));
    });
    this.droitsGroupes = this.droitsGroupes.filter(g => g.droits.length > 0);

    this.tousLesDroits = this.droitsGroupes.flatMap(g => g.droits);
  }

  // ✅ Cocher / décocher un droit pour un profil
  toggleDroit(profile: ProfilDto, code: string) {
    if (!profile.droits) profile.droits = [];
    const index = profile.droits.findIndex(d => d.code === code);
    if (index > -1) {
      profile.droits.splice(index, 1); // On enlève
    } else {
      const found = this.tousLesDroits.find(d => d.code === code);

      profile.droits.push({ id: '', code, libelle: found?.label || code });
    }
  }

  hasDroit(profile: ProfilDto, code: string): boolean {
    return profile.droits?.some(d => d.code === code) ?? false;
  }

  // ✅ Tout cocher / tout décocher pour un profil
  toggleTousLesDroits(profile: ProfilDto) {
    if (profile.droits.length === this.tousLesDroits.length) {
      profile.droits = [];
    } else {
      profile.droits = this.tousLesDroits.map(d => ({ id: '', code: d.code, libelle: d.label }));
    }
  }

  // ✅ On extrait juste les codes pour envoyer au back
  private codesDe(profile: ProfilDto): string[] {
    return profile.droits.map(d => d.code);
  }

  // ✅ Sauvegarder UN profil
  sauvegarder(profile: ProfilDto) {
    this.isSaving = true;
    this.messageError = false;
    this.profileService.updateDroits(profile.id, this.codesDe(profile)).subscribe({
      next: (updated) => {
        profile.droits = updated.droits ?? profile.droits;
        this.message = `Droits de ${profile.nomProfil} enregistrés ✅`;
        this.isSaving = false;
        setTimeout(() => this.message = '', 3000);
      },
      error: (err) => {
        console.error(err);
        this.message = `Erreur lors de la sauvegarde de ${profile.nomProfil}`;
        this.isSaving = false;
      }
    });
  }

  // ✅ Sauvegarder TOUS les profils d'un coup
  sauvegarderTout() {
    if (this.profiles.length === 0) return;
    this.isSaving = true;
    this.messageError = false;

    const requetes = this.profiles.map(p =>
      this.profileService.updateDroits(p.id, this.codesDe(p))
    );

    forkJoin(requetes).subscribe({
      next: (results) => {
        // ✅ On met à jour chaque profil avec la réponse du backend
        results.forEach((updated, i) => {
          this.profiles[i].droits = updated.droits ?? this.profiles[i].droits;
        });
        this.message = 'Tous les droits enregistrés ✅';
        this.isSaving = false;
        setTimeout(() => this.message = '', 3000);
      },
      error: (err) => {
        console.error(err);
        this.message = 'Erreur : certains profils n’ont pas été enregistrés';
        this.messageError = true;
        this.isSaving = false;
      }
    });
  }

  // --- Modale Ajout Droit ---
  ouvrirModaleAjout() {
    this.nouveauDroit = { code: '', libelle: '' };
    this.erreurCreation = '';
    this.showModalAjout = true;
  }

  fermerModaleAjout() {
    this.showModalAjout = false;
  }

  creerDroit() {
    if (!this.nouveauDroit.code.trim()) {
      this.erreurCreation = 'Le code est obligatoire';
      return;
    }
    this.isCreatingDroit = true;
    this.erreurCreation = '';

    const dto: DroitRequestDto = {
      code: this.nouveauDroit.code.trim().toUpperCase().replace(/ /g, '_'),
      libelle: this.nouveauDroit.libelle?.trim() || this.nouveauDroit.code.trim()
    };

    this.droitService.creer(dto).subscribe({
      next: (created) => {
        // ✅ On l'ajoute direct dans les groupes sans recharger toute la page
        const groupeNouveau = this.droitsGroupes.find(g => g.titre === 'Nouveaux droits');
        const affichage = { code: created.code, label: created.libelle || created.code, isNouveau: true };
        if (groupeNouveau) {
          groupeNouveau.droits.push(affichage);
        } else {
          this.droitsGroupes.push({ titre: 'Nouveaux droits', icon: 'bi-stars', droits: [affichage] });
        }
        this.tousLesDroits = this.droitsGroupes.flatMap(g => g.droits);
        this.isCreatingDroit = false;
        this.fermerModaleAjout();
        this.message = `Droit ${created.code} créé ✅ Coche-le maintenant pour les profils`;
        setTimeout(() => this.message = '', 4000);
      },
      error: (err) => {
        this.isCreatingDroit = false;
        this.erreurCreation = err.error?.message || 'Ce droit existe déjà';
      }
    });
  }
}