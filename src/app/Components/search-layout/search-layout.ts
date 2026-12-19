import { SearchService } from './../../Services/search-service';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { ProductItem } from '../../Interfaces/searchlayout-interface';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-search-layout',
  imports: [
    CommonModule,
    RouterLink,
  ],
  templateUrl: './search-layout.html',
  styleUrl: './search-layout.css',
})
export class SearchLayout {
  private searchService = inject(SearchService);
  private route = inject(ActivatedRoute);

  readonly pageSize = 20;
  totalRecords = 0;
  searchTerm = '';
  loading = true;
  hasError = false;

  products$ = this.route.paramMap.pipe(
    map(params => params.get('srh') ?? ''),
    distinctUntilChanged(),
    tap(search => {
      this.searchTerm = search;
      this.loading = true;
      this.hasError = false;
    }),
    switchMap(search =>
      this.searchService.getSearchedProducts(1, this.pageSize, search, 'price', false).pipe(
        tap(response => (this.totalRecords = response.totalCount)),
        map(response => response.items),
        catchError((error: unknown) => {
          console.error('Failed to load search results', error);
          this.totalRecords = 0;
          this.hasError = true;
          return of([] as ProductItem[]);
        }),
        tap(() => (this.loading = false)),
      ),
    ),
  );

  inventorystatus(product: ProductItem): string {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'sold out';
    }
    return product.stockQuantity <= 10 ? 'low stock' : 'in stock';
  }

  getMainImage(product: ProductItem): string {
    const imageUrl = product.images?.find(image => image.isMain && image.url)?.url
      ?? product.images?.find(image => image.url)?.url;

    if (!imageUrl) {
      return 'product-placeholder.svg';
    }

    const apiBaseUrl = environment.apiUrl.endsWith('/')
      ? environment.apiUrl
      : `${environment.apiUrl}/`;
    return new URL(imageUrl, apiBaseUrl).toString();
  }

  onImageError(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement && !image.src.endsWith('/product-placeholder.svg')) {
      image.src = 'product-placeholder.svg';
    }
  }

  getSeverity(product: ProductItem): 'success' | 'warn' | 'danger' {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'danger';
    }
    return product.stockQuantity <= 10 ? 'warn' : 'success';
  }

}
