import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme-service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.removeItem('ecommerce-theme');
    document.documentElement.classList.remove('app-dark');
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.removeItem('ecommerce-theme');
    document.documentElement.classList.remove('app-dark');
  });

  it('stores the initial light mode and persists the toggled mode', () => {
    const themeService = TestBed.inject(ThemeService);

    expect(themeService.isDark()).toBe(false);
    expect(document.documentElement.classList.contains('app-dark')).toBe(false);
    expect(localStorage.getItem('ecommerce-theme')).toBe('light');

    themeService.toggleTheme();

    expect(themeService.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('app-dark')).toBe(true);
    expect(localStorage.getItem('ecommerce-theme')).toBe('dark');
  });

  it('restores a previously selected dark mode', () => {
    localStorage.setItem('ecommerce-theme', 'dark');

    const themeService = TestBed.inject(ThemeService);

    expect(themeService.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('app-dark')).toBe(true);
  });
});
