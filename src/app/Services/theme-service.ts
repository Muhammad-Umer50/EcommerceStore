import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'ecommerce-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly isDark = signal(localStorage.getItem(THEME_STORAGE_KEY) === 'dark');

  constructor() {
    this.persistTheme();
    this.applyTheme();
  }

  toggleTheme(): void {
    this.isDark.update(isDark => !isDark);
    this.persistTheme();
    this.applyTheme();
  }

  private persistTheme(): void {
    localStorage.setItem(THEME_STORAGE_KEY, this.isDark() ? 'dark' : 'light');
  }

  private applyTheme(): void {
    this.document.documentElement.classList.toggle('app-dark', this.isDark());
  }
}
