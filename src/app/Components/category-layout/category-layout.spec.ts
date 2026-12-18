import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CategoryLayout } from './category-layout';
import { CategoryService } from '../../Services/category-service';

describe('CategoryLayout', () => {
  let component: CategoryLayout;
  let fixture: ComponentFixture<CategoryLayout>;
  const category = { id: 1, name: 'Accessories', products: [] };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryLayout],
      providers: [
        provideRouter([]),
        {
          provide: CategoryService,
          useValue: { getCategoriesById: () => of(category) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('resolves category product images against the API host', () => {
    expect(component.getMainImage({
      id: 1,
      name: 'Canvas bag',
      description: '',
      price: 2500,
      priceTotal: 2500,
      priceDiscount: 0,
      isAvailable: true,
      stockQuantity: 3,
      rating: 4.5,
      images: [{ id: 1, url: 'images/canvas-bag.jpg', isMain: true }],
    })).toContain('/images/canvas-bag.jpg');
  });

  it('calculates stock text using availability and quantity', () => {
    const product = {
      id: 1,
      name: 'Canvas bag',
      description: '',
      price: 2500,
      priceTotal: 2500,
      priceDiscount: 0,
      isAvailable: true,
      stockQuantity: 23,
      rating: 4.5,
      images: [],
    };

    expect(component.inventorystatus(product)).toBe('in stock');
    expect(component.inventorystatus({ ...product, stockQuantity: 4 })).toBe('low stock');
    expect(component.inventorystatus({ ...product, isAvailable: false })).toBe('sold out');
    expect(component.getSeverity({ ...product, isAvailable: false })).toBe('danger');
  });
});
