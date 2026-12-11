import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {

  private themeSubject = new BehaviorSubject<Theme>(this.getInitialTheme());
  theme$ = this.themeSubject.asObservable();

  constructor(){
    this.applyTheme(this.themeSubject.value);
  }

  get currentTheme(): Theme{
    return this.themeSubject.value;
  }

  get isDark(): boolean {
    return this.themeSubject.value === 'dark';
  }

  toggle() {
    const next: Theme = this.isDark ? 'light' : 'dark';
    this.setTheme(next);
  }

  setTheme(theme: Theme) {
    this.themeSubject.next(theme);
    localStorage.setItem('theme', theme); 
    this.applyTheme(theme);
  }

  private applyTheme(theme: Theme) {
    // ✅ On met l'attribut sur <html> : <html data-theme="light">
    document.documentElement.setAttribute('data-theme', theme);
  }

  private getInitialTheme(): Theme {
    const saved = localStorage.getItem('theme') as Theme | null;
    if (saved) return saved;
    // ✅ Si jamais choisi, on prend celui du téléphone / PC
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  getTheme() {
    return this.currentTheme;
  }
  
}
