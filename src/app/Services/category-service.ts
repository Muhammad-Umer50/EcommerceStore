import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { categoriesInterface } from '../Interfaces/product-interface';
import { Observable } from 'rxjs';
import { CategorylayoutInterface } from '../Interfaces/categorylayout-interface';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  http = inject(HttpClient);
  url:string = `${environment.apiUrl}categoriesNames`;

  getCategoriesNames():Observable<categoriesInterface[]>{
   return this.http.get<categoriesInterface[]>(this.url);
  }

  getCategoriesById(id:string|null):Observable<CategorylayoutInterface>{
    const url =  `${environment.apiUrl}categoryById?categoryId=${id}`;
    const result = this.http.get<CategorylayoutInterface>(url)
    return result;
  }
}
