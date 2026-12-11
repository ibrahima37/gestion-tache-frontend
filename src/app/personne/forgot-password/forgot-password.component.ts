import { Component } from '@angular/core';
import { PersonneService } from '../../services/personne.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent {

  email = '';
  message = '';
  error = '';
  isLoading = false;

  constructor( private authService: PersonneService){}

  onSubmit(){
    if (!this.email) return;
    this.isLoading = true;
    this.message = '';
    this.error = '';
    
    this.authService.motDePasseOublie(this.email).subscribe({
      next: (msg) => {
        this.message = msg; 
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err.error || 'Email introuvable';
        this.isLoading = false;
      }
    });
  }

}
