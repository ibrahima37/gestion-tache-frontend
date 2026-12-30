import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PersonneService } from '../../services/personne.service';
import { CreerPersonneDto } from '../../core/dtos/personne.dto';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registere',
  standalone: true,
  imports: [ RouterLink, CommonModule, ReactiveFormsModule],
  templateUrl: './registere.component.html',
  styleUrls: ['./registere.component.scss']
})
export class RegistereComponent implements OnInit{

  registerForm!: FormGroup;
  error = '';

  showPassword: boolean = false;

  showSuccess = false;
  private timerPopup: any;

  constructor(private fb: FormBuilder, private authService: PersonneService, private router: Router) {}

  ngOnInit(): void{
    this.registerForm = this.fb.group({
      nom: ['', Validators.required],
      prenoms: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      adresse: [''],
      motDePasse: ['', [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)
      ]]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.registerForm.valid) {
      const dto = this.registerForm.getRawValue() as CreerPersonneDto;
      this.authService.inscription(dto).subscribe({
        next: () => {
          this.showSuccess = true;
          this.timerPopup = setTimeout(() => this.allerAuLogin(), 3000);
        },
        error: () => this.error = 'Erreur lors de l\'inscription'
      });
    }
    else {
      this.registerForm.markAllAsTouched();
    }
  }

  allerAuLogin(): void {
    clearTimeout(this.timerPopup);
    this.showSuccess = false;
    this.router.navigate(['/login']);
  }

  get motDePasse(): string {
    return this.registerForm.get('motDePasse')?.value ?? '';
  }

  get regles() {
    const mdp = this.motDePasse;
    return [
      { label: 'Au moins 8 caractères', valide: mdp.length >= 8 },
      { label: 'Une majuscule', valide: /[A-Z]/.test(mdp) },
      { label: 'Une minuscule', valide: /[a-z]/.test(mdp) },
      { label: 'Un chiffre', valide: /\d/.test(mdp) },
      { label: 'Un caractère spécial (!@#$...)', valide: /[^A-Za-z0-9]/.test(mdp) }
    ];
  }

  get scoreMotDePasse(): number {
    return this.regles.filter(r => r.valide).length;
  }

  get forceMotDePasse(): string {
    if (!this.motDePasse) return '';
    if (this.scoreMotDePasse <= 2) return 'Faible';
    if (this.scoreMotDePasse <= 4) return 'Moyen';
    return 'Fort';
  }
}