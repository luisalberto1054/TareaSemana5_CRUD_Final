import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card" style="max-width:420px; margin:2rem auto;">
      <h2>Login</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <label>Usuario</label>
        <input formControlName="username" />
        <div class="error" *ngIf="form.controls['username'].invalid && form.controls['username'].touched">Usuario requerido</div>

        <label>Contraseña</label>
        <input type="password" formControlName="password" />
        <div class="error" *ngIf="form.controls['password'].invalid && form.controls['password'].touched">Contraseña requerida</div>

        <button class="btn-primary" type="submit" [disabled]="form.invalid">Entrar</button>
      </form>
      <div class="error" *ngIf="error">{{error}}</div>
    </div>
  `
})
export class LoginComponent {
  form = new FormBuilder().group({ username: ['', Validators.required], password: ['', Validators.required] });
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit() {
    this.error = '';
    const v = this.form.value;
    this.auth.login(v.username, v.password).subscribe({ next: () => this.router.navigateByUrl('/'), error: (err) => this.error = err?.error?.message ?? 'Error' });
  }
}
