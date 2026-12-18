import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CategoryService } from '../../Services/category-service';
import { Observable, switchMap } from 'rxjs';
import { CategorylayoutInterface, Product } from '../../Interfaces/categorylayout-interface';
import { DataViewModule, DataViewPageEvent } from 'primeng/dataview';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-category-layout',
  imports: [RouterLink, DataViewModule, CommonModule],
  templateUrl: './category-layout.html',
  styleUrl: './category-layout.css',
})
export class CategoryLayout implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(CategoryService);
  private router = inject(Router);

  category$!: Observable<CategorylayoutInterface>;

  rows = 5;
  first = signal(0);

  ngOnInit(): void {
    this.category$ = this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id');
        return this.service.getCategoriesById(id);
      })
    );

    // Restore page from the URL query param (survives back-navigation, refresh, deep links)
    const savedPage = Number(this.route.snapshot.queryParamMap.get('page')) || 0;
    this.first.set(savedPage * this.rows);
  }

  onPageChange(event: DataViewPageEvent): void {
    this.first.set(event.first);

    const page = Math.floor(event.first / event.rows);

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
      replaceUrl: true, // don't spam browser history with every page click
    });
  }

  getSeverity(product: Product): 'success' | 'warn' | 'danger' {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'danger';
    }
    return product.stockQuantity <= 10 ? 'warn' : 'success';
  }

  getMainImage(product: Product): string {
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

  inventorystatus(product: Product): string {
    if (!product.isAvailable || product.stockQuantity <= 0) {
      return 'sold out';
    }
    return product.stockQuantity <= 10 ? 'low stock' : 'in stock';
  }

  GotoDetails(id: number): void {
    this.router.navigate(['/product-details', id]);
  }
}
