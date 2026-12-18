import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CartLayout } from './cart-layout';
import { CartService } from '../../Services/cart-service';
import { OrderService } from '../../Services/order-service';

describe('CartLayout', () => {
  let component: CartLayout;
  let fixture: ComponentFixture<CartLayout>;
  const cartService = {
    getCartItems: vi.fn(() => of([])),
    DeleteItemFromCart: vi.fn(() => of({})),
  };
  const orderService = {
    CreateOrder: vi.fn(() => of({})),
  };

  beforeEach(async () => {
    localStorage.removeItem('CartId');
    await TestBed.configureTestingModule({
      imports: [CartLayout],
      providers: [
        provideRouter([]),
        { provide: CartService, useValue: cartService },
        { provide: OrderService, useValue: orderService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CartLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('stops loading when no cart id is stored', () => {
    expect(component.loading()).toBe(false);
    expect(component.cartItems()).toEqual([]);
    expect(cartService.getCartItems).not.toHaveBeenCalled();
  });
});
