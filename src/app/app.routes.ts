import { Routes } from '@angular/router';
import { DashboardComponent } from './shared/dashboard/dashboard.component';
import { RegistereComponent } from './personne/registere/registere.component';
import { LoginComponent } from './personne/login/login.component';
import { ForgotPasswordComponent } from './personne/forgot-password/forgot-password.component';
import { StatistiqueComponent } from './shared/statistique/statistique.component';
import { SettingPageComponent } from './shared/setting-page/setting-page.component';
import { HomePageComponent } from './shared/home-page/home-page.component';
import { ResetPasswordComponent } from './personne/reset-password/reset-password.component';
import { CreerRapportComponent } from './rapports/creer-rapport/creer-rapport.component';
import { ListeRapportComponent } from './rapports/liste-rapport/liste-rapport.component';
import { MesRapportsComponent } from './rapports/mes-rapports/mes-rapports.component';
import { AuditLogComponent } from './shared/audit-log/audit-log.component';
import { authGuard, profilGuard } from './core/guards/auth.guard';

export const routes: Routes = [

    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegistereComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent, data: { animation: 'forgot' }},
    { path: 'reset-password', component: ResetPasswordComponent }, 
    { path: '', redirectTo: '/login', pathMatch: 'full' },

    {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: HomePageComponent },
      { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
      { path: 'statistiques', component: StatistiqueComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])] },
      { path: 'settings', component: SettingPageComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])] },

      { path: 'personnes', loadChildren: () => import('./personne/personne-module').then(m => m.PersonneModule) },
      { path: 'categories', loadChildren: () => import('./categories/categories-module').then(m => m.CategoriesModule), canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])] },
      { path: 'taches', loadChildren: () => import('./taches/taches-module').then(m => m.TachesModule) },
      { path: 'profile', loadChildren: () => import('./profiles/profile-module').then(m => m.profileModule), canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])] },

      { path: 'taches/:tacheId/rapport', component: CreerRapportComponent},
      { path: 'rapports/creer', component: CreerRapportComponent},

      { path: 'rapports/liste', component: ListeRapportComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])]},
      { path: 'rapports/admin', component: ListeRapportComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])]},
      { path: 'rappots/mes-rapports', component: MesRapportsComponent},

      { path: 'audit', component: AuditLogComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])]}
    ]
  },

  { path: '**', redirectTo: '/login' }
];
