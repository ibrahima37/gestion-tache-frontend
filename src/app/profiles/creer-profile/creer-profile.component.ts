import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProfileService } from '../../services/profile.service';
import { CreerProfilDto, ProfilDto } from '../../core/dtos/profil.dto';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-creer-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './creer-profile.component.html',
  styleUrls: ['./creer-profile.component.scss']
})
export class CreerProfileComponent implements OnInit{

  form!: FormGroup;
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  id: string | null = null;

  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
      this.form = this.fb.group({
      nomProfil: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(5)]]
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.id;

    if (this.id) {
      this.isLoading = true;
      this.profileService.trouverProfilParId(this.id).subscribe({
        next: (profil) => {
          this.isLoading = false;
          this.form.patchValue({
            nomProfil: profil.nomProfil,
            description: profil.description
          });
        },
        error: (err: HttpErrorResponse) => {
          this.isLoading = false;
          this.errorMessage = 'Profil introuvable.';
          console.error(err);
        }
      });
    }
  }

  get nomProfil() { return this.form.get('nomProfil'); }
  get description() { return this.form.get('description'); }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const dto: CreerProfilDto = this.form.value;

    if (this.isEditMode && this.id) {
      this.profileService.modifierProfil(this.id, dto).subscribe({
        next: () => {
          this.isLoading = false;
          this.successMessage = 'Profil modifié avec succès !';
          setTimeout(() => this.router.navigate(['/profile/liste']), 1000);
        },
        error: (err: HttpErrorResponse) => {
          this.isLoading = false;
          this.errorMessage = err.error?.message || err.error?.detail || 'Erreur lors de la modification.';
          console.error('Erreur modification profil :', err);
        }
      });
      return;
    }

    this.profileService.ajouterProfil(dto).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Profil créé avec succès !';
        this.form.reset();
        setTimeout(() => this.router.navigate(['/profile/liste']), 1000);
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || err.error?.detail || 'Erreur lors de la création du profil.';
        console.error('Erreur création profil :', err);
      }
    });
  }
}