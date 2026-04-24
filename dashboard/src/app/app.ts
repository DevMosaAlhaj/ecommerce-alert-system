import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Alert {
  id: string;
  type: 'high_value' | 'stockout' | 'payment' | 'fraud' | 'shipping_delay' | 'digest';
  priority: 'normal' | 'high' | 'critical';
  title: string;
  message: string;
  channel: string;
  timestamp: string;
  smsSent: boolean;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  filters = signal<('all' | 'normal' | 'high' | 'critical')[]>(['all', 'critical', 'high', 'normal']);
  alerts = signal<Alert[]>([]);
  activeFilter = signal<'all' | 'normal' | 'high' | 'critical'>('all');
  loading = signal(true);
  totalAlerts = signal(0);
  criticalCount = signal(0);
  highCount = signal(0);
  smsCount = signal(0);

  ngOnInit(): void {
    const now = new Date();
    const mockAlerts: Alert[] = [
      { id: '1', type: 'high_value', priority: 'normal', title: 'High Value Order', message: 'Order #1001 — $549.99 — Wireless Headphones × 3', channel: '#orders', timestamp: new Date(now.getTime() - 120000).toISOString(), smsSent: false },
      { id: '2', type: 'stockout', priority: 'critical', title: 'OUT OF STOCK', message: 'USB-C Cable (SKU-1002) — 0 units remaining', channel: '#inventory', timestamp: new Date(now.getTime() - 300000).toISOString(), smsSent: true },
      { id: '3', type: 'payment', priority: 'high', title: 'Payment Refunded', message: 'Order #998 — $129.99 refunded — customer@demo.com', channel: '#payments', timestamp: new Date(now.getTime() - 600000).toISOString(), smsSent: true },
      { id: '4', type: 'fraud', priority: 'critical', title: 'Fraud Signal Detected', message: '3 orders from same IP in 2 minutes — total $1,247.97', channel: '#alerts-critical', timestamp: new Date(now.getTime() - 900000).toISOString(), smsSent: true },
      { id: '5', type: 'stockout', priority: 'high', title: 'Low Stock Warning', message: 'Wireless Mouse (SKU-1005) — 3 units remaining (threshold: 10)', channel: '#inventory', timestamp: new Date(now.getTime() - 1800000).toISOString(), smsSent: false },
      { id: '6', type: 'high_value', priority: 'normal', title: 'High Value Order', message: 'Order #997 — $289.99 — Mechanical Keyboard × 1 + Monitor Arm × 1', channel: '#orders', timestamp: new Date(now.getTime() - 2700000).toISOString(), smsSent: false },
      { id: '7', type: 'shipping_delay', priority: 'high', title: 'Shipping Delay', message: 'Order #990 unfulfilled for 52 hours — customer@demo.com', channel: '#orders', timestamp: new Date(now.getTime() - 3600000).toISOString(), smsSent: false },
      { id: '8', type: 'payment', priority: 'high', title: 'Chargeback Filed', message: 'Order #985 — $89.99 chargeback — reason: product not received', channel: '#payments', timestamp: new Date(now.getTime() - 5400000).toISOString(), smsSent: true },
    ];

    this.alerts.set(mockAlerts);
    this.totalAlerts.set(mockAlerts.length);
    this.criticalCount.set(mockAlerts.filter(a => a.priority === 'critical').length);
    this.highCount.set(mockAlerts.filter(a => a.priority === 'high').length);
    this.smsCount.set(mockAlerts.filter(a => a.smsSent).length);
    this.loading.set(false);
  }

  filteredAlerts(): Alert[] {
    const filter = this.activeFilter();
    if (filter === 'all') return this.alerts();
    return this.alerts().filter(a => a.priority === filter);
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'normal': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'high_value': return '💰';
      case 'stockout': return '📦';
      case 'payment': return '💳';
      case 'fraud': return '🚨';
      case 'shipping_delay': return '🚚';
      case 'digest': return '📊';
      default: return '🔔';
    }
  }

  formatTimeAgo(timestamp: string): string {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  setFilter(filter: 'all' | 'normal' | 'high' | 'critical'): void {
    this.activeFilter.set(filter);
  }
}
