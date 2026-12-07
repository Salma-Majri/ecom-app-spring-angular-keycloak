import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="card">
        <div class="card-header">
          <h2>Historique des Commandes</h2>
          <span class="count-badge" *ngIf="orders.length > 0">{{ orders.length }} commandes</span>
        </div>

        <div *ngIf="orders.length > 0; else loading" class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>N° Commande</th>
                <th>Date</th>
                <th>Statut</th>
                <th class="text-center">Articles</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of orders">
                <td class="id-cell">{{ order.id }}</td>
                <td>{{ order.date | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>
                  <span class="status-badge">{{ order.status }}</span>
                </td>
                <td class="text-center">{{ order.productItems.length || 0 }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #loading>
          <div class="loading-state">
            <p>Chargement des commandes ou aucune commande disponible...</p>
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
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th {
      padding: 14px 24px;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      border-bottom: 1px solid #e2e8f0;
    }
    td {
      padding: 16px 24px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
      font-size: 0.95rem;
    }
    tbody tr:hover { background-color: #f8fafc; }
    .id-cell { font-family: monospace; color: #64748b; }
    .text-center { text-align: center; }
    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 500;
      background-color: #e0f2fe;
      color: #0369a1;
    }
    .loading-state { padding: 40px; text-align: center; color: #64748b; }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.orderService.getOrders().subscribe({
      next: (data) => this.orders = data,
      error: (err) => console.error('Erreur lors de la récupération des commandes :', err)
    });
  }
}
