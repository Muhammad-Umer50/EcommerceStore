import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';

import { Navbar } from './navbar';
import { CategoryService } from '../../Services/category-service';
import { SearchService } from '../../Services/search-service';
import { TokenService } from '../../AuthServices/token-service';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  let router: Router;

  beforeEach(async () => {
    localStorage.removeItem('ecommerce-theme');
    document.documentElement.classList.remove('app-dark');
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        {
          provide: CategoryService,
          useValue: { getCategoriesNames: () => of([]) },
        },
        {
          provide: SearchService,
          useValue: { getSuggestionResult: () => of([]) },
        },
        {
          provide: TokenService,
          useValue: { isLoggedin: () => false, logout: () => undefined },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('navigates to search results using the trimmed query', () => {
    const navigate = vi.spyOn(router, 'navigate');
    component.searchTerm = '  running shoes  ';

    component.onSearchSubmit();

    expect(navigate).toHaveBeenCalledWith(['/search-layout', 'running shoes']);
  });

  it('opens the selected product from search suggestions', () => {
    const navigate = vi.spyOn(router, 'navigate');

    component.onSuggestionSelect({
      id: 42,
      name: 'Running shoes',
      description: 'Lightweight shoes',
      price: 89,
    });

    expect(navigate).toHaveBeenCalledWith(['/product-details', 42]);
  });

  it('toggles the site theme from the header button', () => {
    const themeButton: HTMLButtonElement = fixture.nativeElement.querySelector('.navbar__theme-toggle');

    expect(document.documentElement.classList.contains('app-dark')).toBe(false);
    themeButton.click();

    expect(document.documentElement.classList.contains('app-dark')).toBe(true);
    expect(localStorage.getItem('ecommerce-theme')).toBe('dark');
  });
});
