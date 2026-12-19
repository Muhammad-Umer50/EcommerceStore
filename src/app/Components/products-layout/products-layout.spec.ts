import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ProductsLayout } from './products-layout';
import { ProductInterface, PagedResult } from '../../Interfaces/product-interface';
import { ProductService } from '../../Services/product-service';
import { environment } from '../../../environments/environment';

describe('ProductsLayout', () => {
  let component: ProductsLayout;
  let fixture: ComponentFixture<ProductsLayout>;
  const product: ProductInterface = {
    id: 1,
    name: 'Canvas tote',
    description: 'Everyday carry bag',
    price: 2500,
    priceTotal: 2500,
    priceDiscount: 0,
    isAvailable: true,
    stockQuantity: 4,
    rating: 4.5,
    images: [],
    categories: ['Accessories'],
  };
  const page: PagedResult<ProductInterface> = {
    items: [product],
    pageNumber: 1,
    pageSize: 10,
    totalCount: 27,
    totalPages: 3,
    hasPrevious: false,
    hasNext: true,
  };

  beforeEach(async () => {
    localStorage.removeItem('products-layout-mode');

    await TestBed.configureTestingModule({
      imports: [ProductsLayout],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: { getProducts: () => of(page) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem('products-layout-mode');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the API result count and product data', () => {
    expect(component.totalRecords).toBe(27);
    expect(component.products()).toEqual([product]);
  });

  it('restores and persists the selected product layout', async () => {
    component.onLayoutChange('list');
    expect(localStorage.getItem('products-layout-mode')).toBe('list');

    fixture.destroy();
    fixture = TestBed.createComponent(ProductsLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.layout).toBe('list');
  });

  it('updates the URL page and page size from paginator changes', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate');

    component.onPageChange({ first: 20, rows: 10, page: 2, pageCount: 3 });

    expect(navigate).toHaveBeenCalledWith([], {
      relativeTo: TestBed.inject(ActivatedRoute),
      queryParams: { page: 3, pageSize: 10 },
      queryParamsHandling: 'merge',
    });
  });

  it('keeps the paginator mounted while a page is loading', () => {
    component.loading.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p-paginator')).not.toBeNull();
  });

  it('shows stock labels that match availability and inventory', () => {
    expect(component.getInventoryLabel(product)).toBe('low stock');
    expect(component.getSeverity(product)).toBe('warn');
    expect(component.getInventoryLabel({ ...product, stockQuantity: 23 })).toBe('in stock');
    expect(component.getInventoryLabel({ ...product, isAvailable: false, stockQuantity: 23 })).toBe('sold out');
    expect(component.getInventoryLabel({ ...product, stockQuantity: 0 })).toBe('sold out');
  });

  it('uses a fallback category when the API omits categories', () => {
    expect(component.getCategoryName({ ...product, categories: undefined })).toBe('Featured find');
    expect(component.getCategoryName({ ...product, categories: ['  '] })).toBe('Featured find');
  });

  it('resolves backend-relative images against the API base URL', () => {
    const productWithImage = {
      ...product,
      images: [{ id: 1, url: 'images/canvas-tote.jpg', isMain: true }],
    };

    expect(component.getMainImage(productWithImage))
      .toBe(new URL('images/canvas-tote.jpg', environment.apiUrl).toString());
  });

  it('preserves absolute image URLs and provides a valid fallback', () => {
    const absoluteImage = {
      ...product,
      images: [{ id: 1, url: 'https://cdn.example.com/canvas-tote.jpg', isMain: true }],
    };

    expect(component.getMainImage(absoluteImage)).toBe('https://cdn.example.com/canvas-tote.jpg');
    expect(component.getMainImage(product)).toBe('product-placeholder.svg');
  });

  it('shows a recoverable error when the product request fails', () => {
    const productService = TestBed.inject(ProductService);
    vi.spyOn(productService, 'getProducts').mockReturnValue(
      throwError(() => new Error('request failed')),
    );

    component.loadProducts(1);

    expect(component.loading()).toBe(false);
    expect(component.error()).toContain('try again');
  });
});
