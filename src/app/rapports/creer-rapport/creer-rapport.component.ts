import { Component, OnInit } from '@angular/core';
import { RapportRequestDto } from '../../core/dtos/rapport.dto';
import { RapportService } from '../../services/rapport.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { SignaturePadComponent } from '../../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-creer-rapport',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, SignaturePadComponent],
  templateUrl: './creer-rapport.component.html',
  styleUrls: ['./creer-rapport.component.scss']
})
export class CreerRapportComponent implements OnInit{

  form!: FormGroup;
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  tacheId: string | null = null;
  tacheTitre: string | null = null;

  rapport: RapportRequestDto [] = [];

  signatureBase64 = '';

  constructor(
    private fb: FormBuilder,
    private rapportService: RapportService, 
    private router: Router,
    private route: ActivatedRoute
  ) {}

  onSignatureChange(base64: string) {
    this.signatureBase64 = base64;
    this.form.patchValue({ signature: base64 });
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      titre: ['', [Validators.required, Validators.maxLength(200)]],
      contenu: ['', [Validators.required, Validators.minLength(10)]],
      tacheId: ['', [Validators.required]],
      signature: ['', [Validators.required]],
      nomSignataire: ['', [Validators.required, Validators.minLength(3)]]
    });

    this.tacheId = this.route.snapshot.paramMap.get('tacheId')
      || this.route.snapshot.queryParamMap.get('tacheId');

    if (this.tacheId) {
      this.form.patchValue({ tacheId: this.tacheId });
    }

    this.tacheTitre = this.route.snapshot.queryParamMap.get('tacheTitre');
  }

  get titre() { return this.form.get('titre'); }
  get contenu() { return this.form.get('contenu'); }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      if (this.form.get('tacheId')?.hasError('required')) {
        this.errorMessage = 'Aucune tâche sélectionnée. Retourne sur la liste des tâches et clique sur "Faire un rapport".';
      }
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const dto: RapportRequestDto = {
      titre: this.form.value.titre,
      contenu: this.form.value.contenu,
      tacheId: this.form.value.tacheId,
      signature: this.signatureBase64 || this.form.value.signature, // ✅ La signature est là
      nomSignataire: this.form.value.nomSignataire
    };
    console.log('DTO ENVOYÉ AU BACKEND :', dto);

    this.rapportService.creerRapport(dto).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = 'Rapport envoyé avec succès ! Statut : SOUMIS, en attente de validation.';
        this.form.reset();
        if (this.tacheId) {
          this.form.patchValue({ tacheId: this.tacheId });
        }
        setTimeout(() => this.router.navigate(['/rapports/liste']), 1000);
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        console.error('ERREUR COMPLÈTE :', err);
        console.error('STATUS :', err.status);
        console.error('BODY DU BACKEND :', err.error);
        this.errorMessage = err.error?.message || err.error?.detail || 'Erreur lors de la création du rapport.';
        console.error('Erreur création rapport :', err);
      }
    });
  }
}