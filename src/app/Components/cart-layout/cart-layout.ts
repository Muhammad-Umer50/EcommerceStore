import { OrderService } from './../../Services/order-service';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';
import { RouterLink } from '@angular/router';
import {
  CartItem,
  ShippingLocation,
  ShippingMethod,
} from '../../Interfaces/cart-interface';
import { CartItemsInterface } from '../../Interfaces/cart-items-interface';
import { CartService } from '../../Services/cart-service';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';


@Component({
  selector: 'app-cart-layout',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputNumberModule,
    InputTextModule,
    SelectModule,
    RouterLink,
  ],
  templateUrl: './cart-layout.html',
  styleUrl: './cart-layout.css',
})
export class CartLayout implements OnInit {
  private cartservice = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiBaseUrl = environment.apiUrl;

  cartItems = signal<CartItem[]>([]);
  cartId: string | null = null;
  loading = signal(true);
  loadError = signal(false);
  actionError = signal<string | null>(null);
  placingOrder = signal(false);
  checkoutError = signal(false);

  ngOnInit(): void {
    this.cartId = localStorage.getItem('CartId');

    if (!this.cartId) {
      this.loading.set(false);
      return;
    }

    this.loadCart();
  }

  loadCart(): void {
    if (!this.cartId) {
      this.cartItems.set([]);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.loadError.set(false);
    this.actionError.set(null);
    this.cartservice.getCartItems(Number(this.cartId))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: CartItemsInterface[]) => {
          const normalized: CartItem[] = res.map(item => ({
            ...item,
            quantity: 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 1,
          }));
          this.cartItems.set(normalized);
          this.loading.set(false);
        },
        error: () => {
          this.loadError.set(true);
          this.loading.set(false);
        },
      });
  }

  getMainImage(item: CartItem): string {
    const images = item.cartProductDto?.images ?? [];
    const imageUrl = images.find(image => image.isMain)?.url ?? images[0]?.url;

    if (!imageUrl) {
      return '/product-placeholder.svg';
    }

    const baseUrl = this.apiBaseUrl.endsWith('/') ? this.apiBaseUrl : `${this.apiBaseUrl}/`;
    return new URL(imageUrl, baseUrl).toString();
  }

  onImageError(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement && !image.src.endsWith('/product-placeholder.svg')) {
      image.src = '/product-placeholder.svg';
    }
  }

  shippingMethods: ShippingMethod[] = [
    { label: 'Standard — 5 to 7 days', value: 'Standard', price: 5 },
    { label: 'Express — 2 to 3 days', value: 'Express', price: 15 },
    { label: 'Next day', value: 'NextDay', price: 30 },
  ];

  selectedShipping = signal<ShippingMethod>(this.shippingMethods[0]);

  countries = [
    { label: 'Pakistan', value: 'PK' },
    { label: 'United States', value: 'US' },
    { label: 'United Kingdom', value: 'UK' },
    { label: 'United Arab Emirates', value: 'AE' },
  ];

  shippingForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.shippingForm = this.fb.group({
      address: ['', Validators.required],
      city: ['', Validators.required],
      country: ['PK', Validators.required],
    });
  }

  itemCount = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0)
  );

  subtotal = computed(() =>
    this.cartItems().reduce(
      (sum, item) => sum + item.cartProductDto.price * item.quantity,
      0
    )
  );

  shippingCost = computed(() => this.selectedShipping().price);

  total = computed(() => this.subtotal() + this.shippingCost());

  updateQuantity(item: CartItem, quantity: number | null): void {
    if (quantity == null || quantity < 1) {
      return;
    }

    this.cartItems.update((items) =>
      items.map((i) => (i.id === item.id ? { ...i, quantity } : i))
    );
  }

  removeItem(item: CartItem): void {
    this.actionError.set(null);
    this.cartItems.update((items) => items.filter((i) => i.id !== item.id));
    this.cartservice.DeleteItemFromCart(item.cartId, item.productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => this.actionError.set('The item could not be removed. Refresh your cart to sync it.'),
      });
  }

  selectShipping(methodValue: string): void {
    const method = this.shippingMethods.find((m) => m.value === methodValue);
    if (method) {
      this.selectedShipping.set(method);
    }
  }

  placeOrder(): void {
    this.shippingForm.markAllAsTouched();

    if (this.shippingForm.invalid || this.cartItems().length === 0) {
      return;
    }

    this.checkoutError.set(false);
    this.placingOrder.set(true);
    const order = {
      items: this.cartItems().map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      paymentMethod: 'jolopaisa',
      shippingMethod: this.selectedShipping().value,
      shippingAddressDetails: this.shippingForm.value as ShippingLocation,
    };
    this.orderService.CreateOrder(order).subscribe({
      next: () => {
        this.placingOrder.set(false);
        this.router.navigate(['order-layout']);
      },
      error: () => {
        this.placingOrder.set(false);
        this.checkoutError.set(true);
      },
    });
  }
}
