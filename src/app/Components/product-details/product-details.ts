import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { GalleriaModule } from 'primeng/galleria';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { catchError, map, merge, Observable, of, Subject, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductdetailsInterface, ProductImage } from '../../Interfaces/productdetails-interface';
import { TokenService } from '../../AuthServices/token-service';
import { CartService } from '../../Services/cart-service';
import { ProductDetailsService } from '../../Services/product-details-service';

type ProductLoadResult =
  | { kind: 'success'; product: ProductdetailsInterface }
  | { kind: 'error'; message: string };

@Component({
  selector: 'app-product-details',
  imports: [CurrencyPipe, DecimalPipe, GalleriaModule, ToastModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
  providers: [MessageService],
})
export class ProductDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productDetailsService = inject(ProductDetailsService);
  private readonly cartService = inject(CartService);
  private readonly tokenService = inject(TokenService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly reloadRequests = new Subject<string>();
  currentProductId: string | null = null;

  readonly product = signal<ProductdetailsInterface | null>(null);
  readonly images = signal<ProductImage[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly addingToCart = signal(false);
  readonly ratingStars = [1, 2, 3, 4, 5];
  readonly placeholderImage = '/product-placeholder.svg';

  ngOnInit(): void {
    merge(
      this.route.paramMap.pipe(map((params) => params.get('id'))),
      this.reloadRequests,
    )
      .pipe(
        switchMap((id): Observable<ProductLoadResult> => {
          this.currentProductId = id;
          this.loading.set(true);
          this.product.set(null);
          this.images.set([]);
          this.error.set(null);

          if (!id) {
            return of({ kind: 'error', message: 'A product could not be identified.' });
          }

          return this.productDetailsService.getDetails(id).pipe(
            map((product): ProductLoadResult => ({ kind: 'success', product })),
            catchError((error: unknown) => {
              console.error('Unable to load product details.', error);
              return of({
                kind: 'error',
                message: 'We could not load this product. Please try again.',
              } satisfies ProductLoadResult);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result: ProductLoadResult) => {
        this.loading.set(false);

        if (result.kind === 'error') {
          this.error.set(result.message);
          return;
        }

        this.product.set(result.product);
        this.images.set(
          [...(result.product.images ?? [])]
            .filter((image) => Boolean(image.url))
            .sort((first, second) => Number(second.isMain) - Number(first.isMain)),
        );
      });
  }

  retryLoading(): void {
    if (this.currentProductId) {
      this.reloadRequests.next(this.currentProductId);
    }
  }

  getImageUrl(image: ProductImage | undefined): string {
    if (!image?.url) {
      return this.placeholderImage;
    }

    try {
      return new URL(image.url, environment.apiUrl).href;
    } catch {
      return this.placeholderImage;
    }
  }

  onImageError(event: Event): void {
    const image = event.target;
    if (image instanceof HTMLImageElement && !image.src.endsWith(this.placeholderImage)) {
      image.src = this.placeholderImage;
    }
  }

  addToCart(product: ProductdetailsInterface): void {
    if (!this.tokenService.isLoggedin()) {
      this.messageService.add({
        severity: 'info',
        summary: 'Sign in required',
        detail: 'Please sign in to add items to your cart.',
      });
      return;
    }

    if (!product.isAvailable || product.stockQuantity <= 0 || this.addingToCart()) {
      return;
    }

    this.addingToCart.set(true);
    this.cartService
      .AddToCart(product.id)
      .pipe(
        tap(() => {
          this.messageService.add({
            severity: 'success',
            summary: 'Added to cart',
            detail: `${product.name} was added to your cart.`,
          });
        }),
        catchError((error: unknown) => {
          console.error('Unable to add product to cart.', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Could not add to cart',
            detail: 'Please try again in a moment.',
          });
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        complete: () => this.addingToCart.set(false),
      });
  }
}
