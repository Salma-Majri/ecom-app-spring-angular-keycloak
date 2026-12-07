import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import Keycloak from 'keycloak-js';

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

          <div class="user-menu-container" *ngIf="username">
            <button class="user-dropdown-btn" (click)="toggleDropdown()">
              <span class="username-text">{{ username }}</span> <span class="arrow">▼</span>
            </button>
            <div class="dropdown-menu" [class.show]="isDropdownOpen">
              <button class="dropdown-item logout-btn" (click)="onLogout()">
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>
      <main>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background-color: #f1f5f9; margin: 0; }
    .navbar { background-color: #0f172a; color: #ffffff; padding: 16px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .nav-content { max-width: 900px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    .nav-left { display: flex; align-items: center; gap: 32px; }
    .brand { font-size: 1.2rem; font-weight: 600; letter-spacing: 0.02em; }
    .nav-links { display: flex; gap: 16px; }
    .nav-links a { color: #94a3b8; text-decoration: none; font-size: 0.95rem; font-weight: 500; padding: 6px 12px; border-radius: 6px; transition: all 0.2s; }
    .nav-links a:hover { color: #ffffff; background-color: #1e293b; }
    .nav-links a.active { color: #ffffff; background-color: #334155; }
    .user-menu-container { position: relative; }
    .user-dropdown-btn { background-color: #1e293b; color: #38bdf8; border: 1px solid #334155; padding: 6px 14px; border-radius: 999px; font-size: 0.85rem; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 6px; }
    .user-dropdown-btn:hover { background-color: #334155; }
    .arrow { font-size: 0.65rem; }
    .dropdown-menu { position: absolute; right: 0; top: calc(100% + 8px); background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); padding: 6px; min-width: 130px; display: none; z-index: 100; }
    .dropdown-menu.show { display: block; }
    .dropdown-item { width: 100%; background: none; border: none; text-align: left; padding: 8px 12px; font-size: 0.85rem; color: #ef4444; font-weight: 500; border-radius: 6px; cursor: pointer; }
    .dropdown-item:hover { background-color: #fee2e2; }
  `]
})
export class AppComponent implements OnInit {
  title = 'angular-front-app';
  username: string = '';
  isDropdownOpen: boolean = false;

  private keycloak = inject(Keycloak);

  async ngOnInit() {
    if (this.keycloak.authenticated) {
      const profile = await this.keycloak.loadUserProfile();
      this.username = profile.username || '';
    }
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  onLogout() {
    this.keycloak.logout({ redirectUri: window.location.origin });
  }
}
