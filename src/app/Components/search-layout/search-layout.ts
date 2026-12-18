import { SearchService } from './../../Services/search-service';
import { Component, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, map, switchMap, tap } from 'rxjs';
import { ProductItem } from '../../Interfaces/searchlayout-interface';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-search-layout',
  imports: [
    ButtonModule,
    DataViewModule,
    CommonModule,
    PaginatorModule,
  ],
  templateUrl: './search-layout.html',
  styleUrl: './search-layout.css',
})
export class SearchLayout {
  private searchService = inject(SearchService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  imageBaseUrl = environment.apiUrl;

  first = 0;
  rows = 5;
  totalRecords = 0;

  /** Tracks the last search term seen so we can reset to page 1 when it changes. */
  private lastSearch: string | null = null;

  products$ = this.route.paramMap.pipe(
    switchMap(params => {
      const search = params.get('srh') ?? '';

      return this.route.queryParamMap.pipe(
        switchMap(queryParams => {
          const pageFromUrl = Number(queryParams.get('page')) || 1;

          // If the search term changed, reset the page in the URL to 1.
          // The navigate() call below will trigger a fresh emission with page=1,
          // so we skip fetching here and let that emission do the work.
          if (this.lastSearch !== null && this.lastSearch !== search && pageFromUrl !== 1) {
            this.lastSearch = search;
            this.router.navigate([], {
              relativeTo: this.route,
              queryParams: { page: 1 },
              queryParamsHandling: 'merge',
            });
            return EMPTY;
          }
          this.lastSearch = search;

          this.first = (pageFromUrl - 1) * this.rows;


          return this.searchService
            .getSearchedProducts(pageFromUrl, this.rows, search, 'price', false)
            .pipe(
              tap(res => (this.totalRecords = res.totalCount)),
              map(res => res.items),
            );

        })

      );
    })
  );

  onPageChange(event: PaginatorState): void {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 5;
    const page = Math.floor(this.first / this.rows) + 1;

    // Reflect the page in the URL, e.g. http://localhost:4200/?page=2
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  inventorystatus(product: ProductItem): string {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'sold out';
    }
    return product.stockQuantity <= 10 ? 'low stock' : 'in stock';
  }

  getMainImage(product: ProductItem): string {
    const main = product.images.find(img => img.isMain);
    return main?.url ?? product.images[0]?.url ?? 'assets/placeholder.png';
  }

  getSeverity(product: ProductItem): 'success' | 'warn' | 'danger' {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'danger';
    }
    return product.stockQuantity <= 10 ? 'warn' : 'success';
  }

  GotoDetails(id: number): void {
    this.router.navigate(['/product-details', id]);
  }
}
