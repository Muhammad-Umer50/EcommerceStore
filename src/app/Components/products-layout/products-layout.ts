import { afterNextRender, Component, DestroyRef, Injector, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SelectButtonModule } from 'primeng/selectbutton';
import { catchError, map, of, Subject, switchMap, tap } from 'rxjs';
import { ProductInterface } from '../../Interfaces/product-interface';
import { ProductService } from '../../Services/product-service';
import { environment } from '../../../environments/environment';

const PAGE_SIZES = [10, 20, 30];
const LAYOUT_STORAGE_KEY = 'products-layout-mode';

@Component({
  selector: 'app-products-layout',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    PaginatorModule,
    SelectButtonModule,
  ],
  templateUrl: './products-layout.html',
  styleUrl: './products-layout.css',
})
export class ProductsLayout implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly products = signal<ProductInterface[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly skeletonItems = [1, 2, 3, 4, 5, 6];
  readonly layoutOptions: Array<'grid' | 'list'> = ['grid', 'list'];

  private readonly pageRequests = new Subject<{ page: number; rows: number }>();

  layout: 'list' | 'grid' = 'grid';
  first = 0;
  rows = 10;
  totalRecords = 0;

  private pendingScrollRestore: number | null = null;

  ngOnInit(): void {
    const savedLayout = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (savedLayout === 'grid' || savedLayout === 'list') {
      this.layout = savedLayout;
    }

    const savedScrollPosition = Number(sessionStorage.getItem('home-scroll-position'));
    this.pendingScrollRestore = Number.isFinite(savedScrollPosition) && savedScrollPosition > 0
      ? savedScrollPosition
      : null;

    this.pageRequests.pipe(
      tap(({ page, rows }) => {
        this.loading.set(true);
        this.error.set(null);
        this.rows = rows;
        this.first = (page - 1) * rows;
      }),
      switchMap(({ page, rows }) => this.productService.getProducts(page, rows).pipe(
        map(data => ({ kind: 'success' as const, data, page, rows })),
        catchError(() => of({ kind: 'error' as const, page, rows })),
      )),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(result => {
      if (result.kind === 'error') {
        this.error.set('We could not load products. Check your connection and try again.');
        this.loading.set(false);
        return;
      }

      this.products.set(result.data.items);
      this.totalRecords = result.data.totalCount;
      this.rows = Number.isInteger(result.data.pageSize) && result.data.pageSize > 0
        ? result.data.pageSize
        : result.rows;
      const currentPage = Number.isInteger(result.data.pageNumber) && result.data.pageNumber > 0
        ? result.data.pageNumber
        : result.page;
      this.first = (currentPage - 1) * this.rows;
      this.loading.set(false);
      this.restoreHomeScrollPosition();
    });

    this.route.queryParamMap.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(params => {
      const requestedPage = Number(params.get('page'));
      const requestedRows = Number(params.get('pageSize'));
      const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
      const rows = PAGE_SIZES.includes(requestedRows) ? requestedRows : 10;
      this.first = (page - 1) * rows;
      this.loadProducts(page, rows);
    });
  }

  ngOnDestroy(): void {
    sessionStorage.setItem('home-scroll-position', window.scrollY.toString());
  }

  private restoreHomeScrollPosition(): void {
    const position = this.pendingScrollRestore;
    if (position === null) {
      return;
    }

    this.pendingScrollRestore = null;
    afterNextRender(() => window.scrollTo(0, position), { injector: this.injector });
  }

  loadProducts(page: number, rows = this.rows): void {
    if (!Number.isInteger(page) || page < 1) {
      return;
    }

    this.pageRequests.next({
      page,
      rows: PAGE_SIZES.includes(rows) ? rows : 10,
    });
  }

  onPageChange(event: PaginatorState): void {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? this.rows;
    const page = Math.floor(this.first / this.rows) + 1;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page, pageSize: this.rows },
      queryParamsHandling: 'merge',
    });
  }

  onLayoutChange(layout: 'grid' | 'list'): void {
    this.layout = layout;
    localStorage.setItem(LAYOUT_STORAGE_KEY, layout);
  }

  getMainImage(product: ProductInterface): string {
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

  getCategoryName(product: ProductInterface): string {
    return product.categories?.[0]?.trim() || 'Featured find';
  }

  getInventoryLabel(product: ProductInterface): string {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'sold out';
    }
    return product.stockQuantity <= 10 ? 'low stock' : 'in stock';
  }

  getSeverity(product: ProductInterface): 'success' | 'warn' | 'danger' {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'danger';
    }
    return product.stockQuantity <= 10 ? 'warn' : 'success';
  }

  GotoDetails(id: number): void {
    this.router.navigate(['/products', id]);
  }
}
