import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppbarComponent } from '../appbar/appbar.component';
import { FooterComponent } from '../footer/footer.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterModule,
    AppbarComponent,
    FooterComponent,
    CommonModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {

  isLoading: boolean = false;

  selectedPersonneId: string | null = null;

  onPersonneSelected(personneId: string) {
    this.selectedPersonneId = personneId;
  }

}