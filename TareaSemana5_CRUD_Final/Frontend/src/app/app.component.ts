import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  template: `
    <nav style="background:#111827; color:white; padding:.6rem 1rem;">
      <a routerLink="/" style="color:white; text-decoration:none; margin-right:1rem;">Productos</a>
      <a routerLink="/crear" style="color:white; text-decoration:none;">Crear</a>
      <a routerLink="/login" style="color:white; text-decoration:none; float:right;">Login</a>
    </nav>
    <router-outlet></router-outlet>
  `
})
export class AppComponent {}
