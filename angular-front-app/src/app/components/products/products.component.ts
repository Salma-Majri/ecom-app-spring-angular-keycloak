import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/Produit.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="card">
        <div class="card-header">
          <h2>Catalogue des Produits</h2>
          <span class="count-badge" *ngIf="products.length > 0">{{ products.length }} articles</span>
        </div>

        <div *ngIf="products.length > 0; else loading" class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Référence</th>
                <th>Désignation</th>
                <th class="text-right">Prix unitaire</th>
                <th class="text-center">Disponibilité</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of products">
                <td class="id-cell">#{{ p.id }}</td>
                <td class="name-cell">{{ p.name }}</td>
                <td class="price-cell">{{ p.price | number:'1.2-2' }} DH</td>
                <td class="text-center">
                  <span class="stock-badge" [class.low-stock]="p.quantity < 5">
                    {{ p.quantity }} en stock
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #loading>
          <div class="loading-state">
            <p>Chargement du catalogue en cours...</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 900px;
      margin: 30px auto;
      padding: 0 20px;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .card {
      background: #ffffff;
      border-radius: 10px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
      border: 1px solid #e2e8f0;
      overflow: hidden;
    }
    .card-header {
      padding: 20px 24px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: #f8fafc;
    }
    .card-header h2 {
      margin: 0;
      font-size: 1.25rem;
      color: #1e293b;
      font-weight: 600;
    }
    .count-badge {
      background: #e2e8f0;
      color: #475569;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 500;
    }
    .table-wrapper {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    th {
      padding: 14px 24px;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      border-bottom: 1px solid #e2e8f0;
      background-color: #ffffff;
    }
    td {
      padding: 16px 24px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
      font-size: 0.95rem;
    }
    tbody tr:hover {
      background-color: #f8fafc;
    }
    tbody tr:last-child td {
      border-bottom: none;
    }
    .id-cell {
      font-family: monospace;
      color: #64748b;
      font-size: 0.9rem;
    }
    .name-cell {
      font-weight: 500;
      color: #0f172a;
    }
    .price-cell {
      text-align: right;
      font-weight: 600;
      color: #0f172a;
    }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .stock-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 500;
      background-color: #dcfce7;
      color: #166534;
    }
    .stock-badge.low-stock {
      background-color: #fee2e2;
      color: #991b1b;
    }
    .loading-state {
      padding: 40px;
      text-align: center;
      color: #64748b;
    }
  `]
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => this.products = data,
      error: (err) => console.error('Erreur lors de la récupération des produits :', err)
    });
  }
}
