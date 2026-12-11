import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PersonneService } from '../../services/personne.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit{

  token = '';
  nouveauMotDePasse = '';
  confirmationMotDePasse = '';
  message = '';
  error = '';
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: PersonneService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    console.log('Token reçu:', this.token);
    if (!this.token) {
      this.error = 'Lien invalide. Redemande un lien.';
    }
  }

  onSubmit() {
    if (this.nouveauMotDePasse !== this.confirmationMotDePasse) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }
    this.isLoading = true;
    this.authService.reinitialiserMotDePasse({
      token: this.token,
      nouveauMotDePasse: this.nouveauMotDePasse,
      confirmationMotDePasse: this.confirmationMotDePasse
    }).subscribe({
      next: (msg) => {
        this.message = msg;
        this.isLoading = false;
        // ✅ Après 2 secondes, retour au login
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.error = err.error || 'Lien expiré ou invalide';
        this.isLoading = false;
      }
    });
  }

}
