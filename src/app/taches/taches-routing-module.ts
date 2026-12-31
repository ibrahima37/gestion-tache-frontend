import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreerTacheComponent } from './creer-tache/creer-tache.component';
import { ListeTacheComponent } from './liste-tache/liste-tache.component';
import { MesTachesComponent } from './mes-taches/mes-taches.component';
import { profilGuard } from '../core/guards/auth.guard';

const routes: Routes = [
  { path: 'creer', component: CreerTacheComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])] },
  { path: 'liste', component: ListeTacheComponent, canActivate: [profilGuard(['SUPER_ADMIN', 'ADMIN'])] },
  { path: 'mesTaches', component: MesTachesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TachesRoutingModule { }
