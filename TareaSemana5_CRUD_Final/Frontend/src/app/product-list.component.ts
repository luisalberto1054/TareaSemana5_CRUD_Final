import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from './product.service';
import { Producto } from './product.model';

@Component({
  standalone: true,
  selector: 'app-product-list',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="card">
      <h2>Listado de Productos</h2>
      <div *ngIf="loading">Cargando...</div>
      <table *ngIf="!loading">
        <thead><tr><th>Id</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
        <tbody>
          <tr *ngFor="let p of productos">
            <td>{{p.id}}</td><td>{{p.nombre}}</td><td>{{p.precio | number:'1.2-2'}}</td><td>{{p.stock}}</td>
            <td>
              <a [routerLink]="['/editar', p.id]"><button class="btn-primary">Editar</button></a>
              <button class="btn-danger" (click)="onDelete(p.id)">Eliminar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class ProductListComponent {
  private svc = inject(ProductService);
  private router = inject(Router);
  productos: Producto[] = [];
  loading = true;
  constructor() { this.load(); }
  load() {
    this.loading = true;
    this.svc.list().subscribe({ next: (r) => { this.productos = r; this.loading = false; }, error: () => { this.productos = []; this.loading = false; } });
  }
  onDelete(id: number) {
    if (!confirm('¿Eliminar producto?')) return;
    this.svc.delete(id).subscribe({ next: () => this.load(), error: () => alert('Error eliminando') });
  }
}
