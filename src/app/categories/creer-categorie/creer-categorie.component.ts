import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategorieService } from '../../services/categorie.service';
import { CategorieDto } from '../../core/dtos/categorie.dto';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-creer-categorie',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule],
  templateUrl: './creer-categorie.component.html',
  styleUrl: './creer-categorie.component.scss'
})
export class CreerCategorieComponent implements OnInit{

  form!:FormGroup;

  showSuccess = false;
  messageSuccess = '';
  private timerPopup: any;

  constructor(private fb: FormBuilder, private categorieService: CategorieService) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nomCategorie: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.form.valid) {
      const nouvelleCategorie: CategorieDto = { nomCategorie: this.form.value.nomCategorie };

      this.categorieService.creerCategorie(nouvelleCategorie).subscribe({
        next: (res) => {
          console.log('Catégorie créée', res);
          this.messageSuccess = `La catégorie "${res.nomCategorie}" a bien été créée.`;
          this.showSuccess = true;
          this.form.reset(); 

          clearTimeout(this.timerPopup);
          this.timerPopup = setTimeout(() => this.fermerPopup(), 3000);
        },
        error: (err) => console.error('Erreur création', err)
      });
    } else {
      this.form.markAllAsTouched();
    }
  }

  fermerPopup(): void {
    this.showSuccess = false;
    clearTimeout(this.timerPopup);
  }

}
