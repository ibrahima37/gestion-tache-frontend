import { Component, OnInit } from '@angular/core';
import { PersonneService } from '../../services/personne.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DrawerComponent } from '../drawer/drawer.component';
import { TokenServiceService } from '../../services/token-service.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-appbar',
  standalone: true,
  imports: [CommonModule, DrawerComponent, HeaderComponent],
  templateUrl: './appbar.component.html',
  styleUrls: ['./appbar.component.scss']
})
export class AppbarComponent implements OnInit{

  isDrawerOpen = false;
  prenomNom: string = '';
  username: string = '';

  constructor(
    private autheService: PersonneService,
    private tokenService: TokenServiceService, 
    private router: Router){}

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    if (user) {
      this.username = user.email ?? '';
      this.prenomNom = `${user.prenoms ?? ''} ${user.nom ?? ''}`.trim();
    }

    // 2. Si pas d'user en localStorage, essaie de décoder le token
    if (!this.prenomNom) {
      const payload = this.tokenService.getPayload();
      if (payload) {
        this.prenomNom = `${payload.prenoms ?? payload.prenom ?? ''} ${payload.nom ?? ''}`.trim();
        this.username = payload.sub ?? payload.email ?? '';
      }
    }
  }

  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
  }

  closeDrawer() {
    this.isDrawerOpen = false;
  }

  logout() {
    this.autheService.logout();
  }
}