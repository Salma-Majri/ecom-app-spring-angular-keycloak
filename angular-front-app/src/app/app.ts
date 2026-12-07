import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductsComponent } from './components/products/products.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ProductsComponent],
  template: `
    <div class="app-layout">
      <header class="navbar">
        <div class="nav-content">
          <span class="brand">E-Commerce Store</span>
          <span class="user-status">Connecté</span>
        </div>
      </header>
      <main>
        <app-products />
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background-color: #f1f5f9;
      margin: 0;
    }
    .navbar {
      background-color: #0f172a;
      color: #ffffff;
      padding: 16px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .nav-content {
      max-width: 900px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .brand {
      font-size: 1.2rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .user-status {
      font-size: 0.85rem;
      background-color: #1e293b;
      color: #38bdf8;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid #334155;
    }
  `]
})
export class AppComponent {
  title = 'angular-front-app';
}
