import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductdetailsInterface } from '../../Interfaces/productdetails-interface';
import { CartService } from '../../Services/cart-service';
import { ProductDetailsService } from '../../Services/product-details-service';
import { TokenService } from '../../AuthServices/token-service';
import { ProductDetails } from './product-details';

describe('ProductDetails', () => {
  let component: ProductDetails;
  let fixture: ComponentFixture<ProductDetails>;
  let productService: { getDetails: ReturnType<typeof vi.fn> };
  let cartService: { AddToCart: ReturnType<typeof vi.fn> };
  let tokenService: { isLoggedin: ReturnType<typeof vi.fn> };

  const product: ProductdetailsInterface = {
    id: 42,
    name: 'Everyday Backpack',
    description: 'A practical bag for daily use.',
    price: 2500,
    priceTotal: 2500,
    priceDiscount: 0,
    isAvailable: true,
    stockQuantity: 8,
    rating: 4.5,
    images: [
      { id: 1, url: '/images/backpack-side.jpg', isMain: false },
      { id: 2, url: '/images/backpack-main.jpg', isMain: true },
    ],
  };

  beforeEach(async () => {
    productService = { getDetails: vi.fn().mockReturnValue(of(product)) };
    cartService = { AddToCart: vi.fn().mockReturnValue(of({})) };
    tokenService = { isLoggedin: vi.fn().mockReturnValue(true) };

    await TestBed.configureTestingModule({
      imports: [ProductDetails],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '42' })) },
        },
        { provide: ProductDetailsService, useValue: productService },
        { provide: CartService, useValue: cartService },
        { provide: TokenService, useValue: tokenService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the product and prioritizes its main image', () => {
    expect(productService.getDetails).toHaveBeenCalledWith('42');
    expect(component.product()).toEqual(product);
    expect(component.images()[0].isMain).toBe(true);
    expect(component.loading()).toBe(false);
  });

  it('shows a retryable message when the product request fails', () => {
    productService.getDetails.mockReturnValueOnce(
      throwError(() => new Error('Request failed')),
    );
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    component.retryLoading();

    expect(component.loading()).toBe(false);
    expect(component.error()).toContain('could not load');
  });

  it('resolves relative image paths and preserves absolute URLs', () => {
    expect(component.getImageUrl(product.images[0])).toContain('/images/backpack-side.jpg');
    expect(
      component.getImageUrl({ id: 3, url: 'https://cdn.example.test/item.jpg', isMain: false }),
    ).toBe('https://cdn.example.test/item.jpg');
  });

  it('requires sign-in before making a cart request', () => {
    tokenService.isLoggedin.mockReturnValue(false);

    component.addToCart(product);

    expect(cartService.AddToCart).not.toHaveBeenCalled();
  });

  it('adds an available product to the cart when signed in', () => {
    component.addToCart(product);

    expect(cartService.AddToCart).toHaveBeenCalledWith(product.id);
    expect(component.addingToCart()).toBe(false);
  });

  it('clears the cart loading state when the request fails', () => {
    cartService.AddToCart.mockReturnValueOnce(
      throwError(() => new Error('Request failed')),
    );
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    component.addToCart(product);

    expect(cartService.AddToCart).toHaveBeenCalledWith(product.id);
    expect(component.addingToCart()).toBe(false);
  });
});
