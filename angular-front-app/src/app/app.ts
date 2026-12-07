import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-layout">
      <header class="navbar">
        <div class="nav-content">
          <div class="nav-left">
            <span class="brand">E-Commerce Store</span>
            <nav class="nav-links">
              <a routerLink="/products" routerLinkActive="active">Produits</a>
              <a routerLink="/orders" routerLinkActive="active">Commandes</a>
            </nav>
          </div>
          <span class="user-status">Connecté</span>
        </div>
      </header>
      <main>
        <router-outlet />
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
    .nav-left {
      display: flex;
      align-items: center;
      gap: 32px;
    }
    .brand {
      font-size: 1.2rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .nav-links {
      display: flex;
      gap: 16px;
    }
    .nav-links a {
      color: #94a3b8;
      text-decoration: none;
      font-size: 0.95rem;
      font-weight: 500;
      padding: 6px 12px;
      border-radius: 6px;
      transition: all 0.2s;
    }
    .nav-links a:hover {
      color: #ffffff;
      background-color: #1e293b;
    }
    .nav-links a.active {
      color: #ffffff;
      background-color: #334155;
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
