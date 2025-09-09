import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Producto, ProductoInput } from './product.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private base = 'https://localhost:7248';

  list(): Observable<Producto[]> { return this.http.get<Producto[]>(`${this.base}/api/productos`, { withCredentials: true }); }
  get(id: number) { return this.http.get<Producto>(`${this.base}/api/productos/${id}`, { withCredentials: true }); }
  create(payload: ProductoInput) { return this.http.post<Producto>(`${this.base}/api/productos`, payload, { withCredentials: true }); }
  update(id: number, payload: ProductoInput) { return this.http.put<Producto>(`${this.base}/api/productos/${id}`, payload, { withCredentials: true }); }
  delete(id: number) { return this.http.delete(`${this.base}/api/productos/${id}`, { withCredentials: true }); }
}
