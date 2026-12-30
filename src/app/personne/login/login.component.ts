import { afterNextRender, Component } from '@angular/core';
import { PersonneService } from '../../services/personne.service';
import { AuthResponse, LoginRequest } from '../../core/dtos/personne.dto';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TokenServiceService } from '../../services/token-service.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  loginRequest: LoginRequest = {email: '', motDePasse: ''};
  error = '';
  showPassword: boolean = false;

  chargement = false;

  constructor(
    private authService: PersonneService, 
    private router: Router,
    private tokenService: TokenServiceService
  ) {
    afterNextRender(() => {
      this.authService.ping().subscribe({ error: () => {} });
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    if (this.chargement) return;
    this.chargement = true;
    this.error = '';

    this.authService.connexion(this.loginRequest).subscribe({
      next: (res: AuthResponse) => {
        console.log('LOGIN RESPONSE', res);
        this.tokenService.setToken(res.token);
        this.tokenService.setUser({
          personneId: res.personneId,
          nom: res.nom,
          prenoms: res.prenoms, 
          profils: res.profils
        });
         // ✅ Redirection selon le profil
        const profils = (res.profils ?? []).map((p: any) =>
          (p.nomProfil ?? p).toString().toUpperCase().replace(/[\s-]/g, '_')
        );

        const estAdmin = profils.includes('SUPER_ADMIN')
          || profils.includes('SUPERADMIN')
          || profils.includes('ADMIN');

        this.router.navigate([estAdmin ? '/taches/liste' : '/dashboard']);
        //this.router.navigate(['/dashboard'])
      },
      error:  (err) => {
        this.chargement = false;
        this.error = err.status === 0
          ? 'Le serveur démarre, réessaie dans quelques secondes.'
          : 'Email ou mot de passe incorrect';
      }
    });
  }

}