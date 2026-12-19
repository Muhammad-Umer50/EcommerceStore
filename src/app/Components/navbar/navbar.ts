import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { SearchService } from './../../Services/search-service';
import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { MenuModule } from 'primeng/menu';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import type { MenuItem } from 'primeng/api';
import { CategoryService } from '../../Services/category-service';
import { categoriesInterface } from '../../Interfaces/product-interface';
import { catchError, distinctUntilChanged, of, Subject, switchMap } from 'rxjs';
import { Suggestioninterface } from '../../Interfaces/suggestioninterface';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { TokenService } from '../../AuthServices/token-service';
import { ThemeService } from '../../Services/theme-service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
  selector: 'app-navbar',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ButtonModule,
    AvatarModule,
    MenuModule,
    OverlayBadgeModule,
    AutoCompleteModule,
    ToastModule,
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
  providers: [MessageService]
})
export class Navbar implements OnInit {
  categoryService = inject(CategoryService);
  SearchService = inject(SearchService);
  TokenService = inject(TokenService);
  themeService = inject(ThemeService);
  private messageService = inject(MessageService);
  router = inject(Router)
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  /** Number shown on the cart badge */
  @Input() cartCount = 0;

  /** Display name shown next to / under the avatar (used as fallback initials) */
  @Input() userName = 'Guest';

  /** Optional profile picture URL. Falls back to initials avatar when absent. */
  @Input() userAvatarUrl?: string;

  /** Store name / logo text shown on the far left */
  @Input() storeName = 'CartProLab';

  /** Emits the current search text whenever the user submits the search */
  @Output() Search = new EventEmitter<string>();

  /** Emits when the cart icon is clicked */
  @Output() cartClick = new EventEmitter<void>();


  categoryItems: MenuItem[] = [];
  categoriesLoading = true;
  categoriesError = false;
  private readonly suggestionQueries = new Subject<string>();

  profileItems: MenuItem[] = [
    { label: 'My Orders', icon: 'pi pi-shopping-bag', routerLink: '/orders' },
    { separator: true },
    { label: 'Sign out', icon: 'pi pi-sign-out', command: () => this.TokenService.logout()},
  ];

  ngOnInit(): void {
    this.loadCategories();
    this.suggestionQueries.pipe(
      distinctUntilChanged(),
      switchMap(query => {
        if (!query) {
          return of([] as Suggestioninterface[]);
        }

        return this.SearchService.getSuggestionResult(query).pipe(
          catchError((err: unknown) => {
            console.error('Failed to load search suggestions', err);
            return of([] as Suggestioninterface[]);
          }),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(res => {
      this.suggestions = res;
      this.cdr.detectChanges();
    });
  }

  loadCategories(): void {
    this.categoriesLoading = true;
    this.categoriesError = false;

    this.categoryService.getCategoriesNames().pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (categories: categoriesInterface[]) => {
        this.categoryItems = [
          ...categories.map((c) => ({
            label: c.name.trim(),
            icon: 'pi pi-tag',
            routerLink: `/categories/${c.id}`,
          })),
          { separator: true },
          { label: 'View all categories', icon: 'pi pi-th-large', routerLink: '/categories' },
        ];
        this.categoriesLoading = false;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        this.categoriesError = true;
        this.categoriesLoading = false;
      },
    });
  }

  get initials(): string {
    return this.userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }

  onSearchSubmit(): void {
    const query = this.searchTerm.trim();
    if (!query) {
      return;
    }
    this.router.navigate(['/search', query]);
  }

  searchTerm = '';
  suggestions: Suggestioninterface[] = [];

  search(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim().toLowerCase();
    this.suggestionQueries.next(query);
  }

  onSuggestionSelect(value: Suggestioninterface): void {
    this.searchTerm = value.name;
    this.router.navigate(['/products', value.id]);
  }

  onCartClick(): void {
    if (this.TokenService.isLoggedin()) {
      this.cartClick.emit();
      this.router.navigate(['/cart']);
      return;
    }

    this.messageService.add({
      severity: 'info',
      summary: 'Sign in required',
      detail: 'Please sign in to view your cart.',
      key: 'tl',
      life: 1800,
    });
  }
}
