import { Component } from '@angular/core';
import { LoginComponent } from '../../personne/login/login.component';
import { RegistereComponent } from '../../personne/registere/registere.component';
import { ListeTacheComponent } from '../../taches/liste-tache/liste-tache.component';
import { MesTachesComponent } from '../../taches/mes-taches/mes-taches.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [ListeTacheComponent, MesTachesComponent],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss']
})
export class HomePageComponent {

  mode: 'login' | 'registere' = 'login';
  loginData = LoginComponent;
  registerData = RegistereComponent;

  basculer(mode: 'login' | 'registere'){
    this.mode = mode;
  }

}
