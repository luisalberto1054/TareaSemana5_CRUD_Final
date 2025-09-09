import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from './product.service';

@Component({
  standalone: true,
  selector: 'app-product-form',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card" style="max-width:900px; margin:2rem auto;">
      <h2 *ngIf="!isEdit">Crear Producto</h2><h2 *ngIf="isEdit">Editar Producto</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-row">
          <div style="flex:2">
            <label>Nombre</label>
            <input formControlName="nombre" />
            <div class="error" *ngIf="form.controls['nombre'].invalid && form.controls['nombre'].touched">Nombre requerido (min 2)</div>
          </div>
          <div style="flex:1">
            <label>Precio</label>
            <input type="number" formControlName="precio" step="0.01" />
            <div class="error" *ngIf="form.controls['precio'].invalid && form.controls['precio'].touched">Precio inválido</div>
          </div>
        </div>
        <div class="form-row">
          <div style="flex:2">
            <label>Descripción</label>
            <input formControlName="descripcion" />
          </div>
          <div style="flex:1">
            <label>Stock</label>
            <input type="number" formControlName="stock" />
            <div class="error" *ngIf="form.controls['stock'].invalid && form.controls['stock'].touched">Stock inválido</div>
          </div>
        </div>
        <button class="btn-primary" type="submit" [disabled]="form.invalid">{{ isEdit ? 'Guardar' : 'Crear' }}</button>
        <button type="button" (click)="onCancel()">Cancelar</button>
      </form>
    </div>
  `
})
export class ProductFormComponent implements OnInit {
  private svc = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  form = new FormBuilder().group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    descripcion: [''],
    precio: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]]
  });
  isEdit = false;
  id = 0;
  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true; this.id = Number(idParam);
      this.svc.get(this.id).subscribe({ next: (p) => this.form.patchValue(p), error: () => alert('No encontrado') });
    }
  }
  onSubmit() {
    if (this.form.invalid) return;
    const payload = this.form.value;
    if (this.isEdit) {
      this.svc.update(this.id, payload).subscribe({ next: () => this.router.navigateByUrl('/'), error: () => alert('Error al guardar') });
    } else {
      this.svc.create(payload).subscribe({ next: () => this.router.navigateByUrl('/'), error: () => alert('Error al crear') });
    }
  }
  onCancel() { this.router.navigateByUrl('/'); }
}
