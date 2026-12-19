import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { SearchLayout } from './search-layout';
import { SearchService } from '../../Services/search-service';

describe('SearchLayout', () => {
  let component: SearchLayout;
  let fixture: ComponentFixture<SearchLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchLayout],
      providers: [
        provideRouter([]),
        {
          provide: SearchService,
          useValue: {
            getSearchedProducts: () => of({ items: [], totalCount: 0 }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('prefers the main product image and uses a placeholder when none exist', () => {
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
      images: [
        { id: 1, url: 'https://cdn.example.com/alternate.jpg', isMain: false },
        { id: 2, url: 'https://cdn.example.com/main.jpg', isMain: true },
      ],
    };

    expect(component.getMainImage(product)).toBe('https://cdn.example.com/main.jpg');
    expect(component.getMainImage({ ...product, images: [] })).toBe('product-placeholder.svg');
  });
});
