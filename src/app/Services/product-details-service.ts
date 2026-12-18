import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductdetailsInterface } from '../Interfaces/productdetails-interface';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductDetailsService {
  http = inject(HttpClient)
  getDetails(id:string |null):Observable<ProductdetailsInterface>{
    const url = `${environment.apiUrl}Products/${id}`;
    const res =  this.http.get<ProductdetailsInterface>(url);
    return res;
  }
}
