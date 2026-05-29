import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, inject, signal, computed } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { Chart } from 'chart.js/auto';
import { ApiService } from '../../../core/services/api.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, Car, Users, FileText, CreditCard, Wallet, AlertTriangle, Clock, CheckCircle, TrendingUp, ArrowUpRight, ArrowDownRight, Eye, Calendar, Activity } from 'lucide-angular';

interface DashboardStats {
  totalVehicles: number; availableVehicles: number; rentedVehicles: number; maintenanceVehicles: number;
  totalClients: number; activeRentals: number; overdueRentals: number;
  totalInvoices: number; unpaidInvoices: number; totalRevenue: number; fleetOccupancyRate: number;
  upcomingReturns: UpcomingReturn[];
}

interface UpcomingReturn {
  rentalId: string; clientFullName: string; vehicleLicensePlate: string;
  vehicleModelName: string; endDate: string; overdue: boolean;
}

interface RevenuePoint { period: string; amount: number; count: number; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [StatCardComponent, StatusBadgeComponent, LucideAngularModule, DecimalPipe, DatePipe],
  template: `
    <div>
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">Tableau de bord</h1>
          <p class="text-sm text-gray-400 mt-0.5">Vue d'ensemble de votre activité</p>
        </div>
        <div class="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full p-1 shadow-sm">
          @for (p of periods; track p.value) {
            <button (click)="selectedPeriod.set(p.value); loadRevenue()"
                    class="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200"
                    [class]="selectedPeriod() === p.value ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-800'">
              {{ p.label }}
            </button>
          }
        </div>
      </div>

      <!-- Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
        <div class="animate-fade-in-up animate-stagger-1">
          <app-stat-card [icon]="CarIcon" label="Véhicules" [value]="s()?.totalVehicles ?? 0" color="blue" trend="12%" [trendUp]="true" />
        </div>
        <div class="animate-fade-in-up animate-stagger-2">
          <app-stat-card [icon]="CheckCircleIcon" label="Disponibles" [value]="s()?.availableVehicles ?? 0" color="emerald" />
        </div>
        <div class="animate-fade-in-up animate-stagger-3">
          <app-stat-card [icon]="ActivityIcon" label="Locations actives" [value]="s()?.activeRentals ?? 0" color="cyan" />
        </div>
        <div class="animate-fade-in-up animate-stagger-4">
          <app-stat-card [icon]="WalletIcon" label="Chiffre d'affaires" [value]="formatCurrency(s()?.totalRevenue ?? 0)" color="purple" trend="8%" [trendUp]="true" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <div class="animate-fade-in-up animate-stagger-5">
          <app-stat-card [icon]="UsersIcon" label="Clients" [value]="s()?.totalClients ?? 0" color="blue" />
        </div>
        <div class="animate-fade-in-up animate-stagger-6">
          <app-stat-card [icon]="AlertTriangleIcon" label="En retard" [value]="s()?.overdueRentals ?? 0" color="rose" />
        </div>
        <div class="animate-fade-in-up animate-stagger-7">
          <app-stat-card [icon]="CreditCardIcon" label="Factures impayées" [value]="s()?.unpaidInvoices ?? 0" color="amber" />
        </div>
        <div class="animate-fade-in-up animate-stagger-8">
          <app-stat-card [icon]="ClockIcon" label="En maintenance" [value]="s()?.maintenanceVehicles ?? 0" color="amber" />
        </div>
      </div>

      <!-- Charts row -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

        <!-- Revenue chart -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 kpi-card animate-fade-in-up">
          <div class="flex items-center justify-between mb-6">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1">Revenus</p>
              <p class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ formatCurrency(totalRevenueInPeriod()) }}</p>
            </div>
            <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
              <lucide-icon [img]="ArrowUpRightIcon" [size]="13"></lucide-icon>+12.5%
            </span>
          </div>
          <canvas #revenueChart height="200"></canvas>
        </div>

        <!-- Fleet occupancy donut -->
        <div class="bg-white rounded-2xl border border-gray-100 p-6 kpi-card animate-fade-in-up">
          <p class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-6">Occupation flotte</p>
          <div class="flex flex-col items-center">
            <div class="relative mb-6">
              <div class="flex justify-center">
                <canvas #fleetChart width="200" height="200"></canvas>
              </div>
              <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span class="text-3xl font-extrabold text-gray-900 tracking-tight">{{ s()?.fleetOccupancyRate ?? 0 }}%</span>
                <span class="text-[11px] text-gray-400 font-medium">occupé</span>
              </div>
            </div>
            <!-- Legend -->
            <div class="w-full space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span class="text-sm text-gray-600">Disponibles</span>
                </div>
                <span class="text-sm font-bold text-gray-900">{{ s()?.availableVehicles ?? 0 }}</span>
              </div>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span class="text-sm text-gray-600">Loués</span>
                </div>
                <span class="text-sm font-bold text-gray-900">{{ s()?.rentedVehicles ?? 0 }}</span>
              </div>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span class="text-sm text-gray-600">Maintenance</span>
                </div>
                <span class="text-sm font-bold text-gray-900">{{ s()?.maintenanceVehicles ?? 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom row -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <!-- Upcoming returns -->
        <div class="bg-white rounded-2xl border border-gray-100 p-6 kpi-card animate-fade-in-up">
          <div class="flex items-center justify-between mb-5">
            <p class="text-[11px] font-bold uppercase tracking-widest text-gray-400">Retours à venir</p>
            <lucide-icon [img]="CalendarIcon" [size]="16" class="text-gray-300"></lucide-icon>
          </div>
          @if (s()?.upcomingReturns?.length) {
            <div class="space-y-1">
              @for (ret of s()!.upcomingReturns; track ret.rentalId) {
                <div class="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                         [class]="ret.overdue ? 'bg-rose-100 text-rose-700' : 'bg-blue-50 text-blue-700'">
                      {{ ret.clientFullName.substring(0, 2).toUpperCase() }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-800">{{ ret.clientFullName }}</p>
                      <p class="text-[11px] text-gray-400">{{ ret.vehicleModelName }} · <span class="font-mono">{{ ret.vehicleLicensePlate }}</span></p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0">
                    <span class="text-xs text-gray-400 hidden sm:block">{{ ret.endDate }}</span>
                    <app-status-badge [status]="ret.overdue ? 'OVERDUE' : 'ACTIVE'" />
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="flex flex-col items-center justify-center py-10 text-gray-300">
              <lucide-icon [img]="CalendarIcon" [size]="28" class="mb-2"></lucide-icon>
              <p class="text-sm font-medium text-gray-400">Aucun retour prévu</p>
              <p class="text-xs text-gray-300 mt-0.5">dans les 7 prochains jours</p>
            </div>
          }
        </div>

        <!-- Quick stats -->
        <div class="bg-white rounded-2xl border border-gray-100 p-6 kpi-card animate-fade-in-up">
          <p class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-5">Résumé rapide</p>
          <div class="space-y-3">
            <div class="flex items-center justify-between py-3.5 px-4 bg-gray-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <lucide-icon [img]="CarIcon" [size]="15" class="text-blue-600"></lucide-icon>
                </div>
                <div>
                  <p class="text-[11px] text-gray-400">Taux d'occupation</p>
                  <p class="text-sm font-bold text-gray-900">{{ s()?.fleetOccupancyRate ?? 0 }}%</p>
                </div>
              </div>
              <svg viewBox="0 0 60 30" class="w-14 h-7">
                <polyline points="0,25 10,20 20,15 30,18 40,10 50,12 60,5" fill="none" stroke="#3B82F6" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>

            <div class="flex items-center justify-between py-3.5 px-4 bg-gray-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <lucide-icon [img]="WalletIcon" [size]="15" class="text-emerald-600"></lucide-icon>
                </div>
                <div>
                  <p class="text-[11px] text-gray-400">Revenu moyen / location</p>
                  <p class="text-sm font-bold text-gray-900">{{ avgRevenue() }} MAD</p>
                </div>
              </div>
              <span class="text-[11px] font-bold text-emerald-600">↑ +5%</span>
            </div>

            <div class="flex items-center justify-between py-3.5 px-4 bg-gray-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                  <lucide-icon [img]="CreditCardIcon" [size]="15" class="text-amber-600"></lucide-icon>
                </div>
                <div>
                  <p class="text-[11px] text-gray-400">Factures en attente</p>
                  <p class="text-sm font-bold text-gray-900">{{ s()?.unpaidInvoices ?? 0 }}</p>
                </div>
              </div>
              @if ((s()?.unpaidInvoices ?? 0) > 0) {
                <span class="text-[11px] font-bold text-rose-600">À traiter</span>
              }
            </div>

            <div class="flex items-center justify-between py-3.5 px-4 bg-gray-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                  <lucide-icon [img]="AlertTriangleIcon" [size]="15" class="text-rose-600"></lucide-icon>
                </div>
                <div>
                  <p class="text-[11px] text-gray-400">En retard</p>
                  <p class="text-sm font-bold text-gray-900">{{ s()?.overdueRentals ?? 0 }} location(s)</p>
                </div>
              </div>
              @if ((s()?.overdueRentals ?? 0) > 0) {
                <span class="relative flex h-2.5 w-2.5">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </span>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(ApiService);

  @ViewChild('revenueChart') revenueChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('fleetChart') fleetChartRef!: ElementRef<HTMLCanvasElement>;

  private revenueChartInstance: Chart | null = null;
  private fleetChartInstance: Chart | null = null;
  private viewReady = false;

  s = signal<DashboardStats | null>(null);
  revenue = signal<RevenuePoint[]>([]);
  selectedPeriod = signal('30d');

  // Icons
  CarIcon = Car; UsersIcon = Users; FileTextIcon = FileText; CreditCardIcon = CreditCard;
  WalletIcon = Wallet; AlertTriangleIcon = AlertTriangle; ClockIcon = Clock; CheckCircleIcon = CheckCircle;
  TrendingUpIcon = TrendingUp; ArrowUpRightIcon = ArrowUpRight; ArrowDownRightIcon = ArrowDownRight;
  EyeIcon = Eye; CalendarIcon = Calendar; ActivityIcon = Activity;

  periods = [
    { value: '7d', label: '7 jours' },
    { value: '30d', label: '30 jours' },
    { value: '90d', label: '3 mois' },
    { value: '12m', label: '12 mois' },
  ];

  totalRevenueInPeriod = computed(() => {
    return this.revenue().reduce((sum, p) => sum + p.amount, 0);
  });

  avgRevenue = computed(() => {
    const stats = this.s();
    if (!stats || stats.activeRentals + stats.overdueRentals === 0) return '0';
    const total = stats.totalRevenue;
    const count = stats.totalInvoices || 1;
    return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 0 }).format(total / count);
  });

  ngOnInit(): void {
    this.api.get<DashboardStats>('/dashboard/stats').subscribe({
      next: data => {
        this.s.set(data);
        this.renderFleetChart();
      },
      error: () => this.s.set(null)
    });
    this.loadRevenue();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderRevenueChart();
    this.renderFleetChart();
  }

  ngOnDestroy(): void {
    this.revenueChartInstance?.destroy();
    this.fleetChartInstance?.destroy();
  }

  loadRevenue(): void {
    const now = new Date();
    let from: Date;
    switch (this.selectedPeriod()) {
      case '7d': from = new Date(now.getTime() - 7 * 86400000); break;
      case '90d': from = new Date(now.getTime() - 90 * 86400000); break;
      case '12m': from = new Date(now.getFullYear() - 1, now.getMonth(), 1); break;
      default: from = new Date(now.getTime() - 30 * 86400000);
    }
    const fromStr = from.toISOString().split('T')[0];
    const toStr = now.toISOString().split('T')[0];
    this.api.get<RevenuePoint[]>('/dashboard/revenue', { from: fromStr, to: toStr }).subscribe({
      next: data => {
        this.revenue.set(data);
        this.renderRevenueChart();
      },
      error: () => this.revenue.set([])
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 0 }).format(amount) + ' MAD';
  }

  private renderRevenueChart(): void {
    if (!this.viewReady || !this.revenueChartRef) return;

    const canvas = this.revenueChartRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Destroy previous instance
    this.revenueChartInstance?.destroy();

    const data = this.revenue();
    const labels = data.map(p => p.period.substring(0, 3));
    const amounts = data.map(p => p.amount);

    // Create gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.02)');

    this.revenueChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Revenus',
          data: amounts,
          fill: true,
          backgroundColor: gradient,
          borderColor: '#3B82F6',
          borderWidth: 2.5,
          pointBackgroundColor: '#3B82F6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index',
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1E293B',
            titleColor: '#F8FAFC',
            bodyColor: '#CBD5E1',
            titleFont: { weight: 'bold', size: 13 },
            bodyFont: { size: 12 },
            padding: 12,
            cornerRadius: 10,
            displayColors: false,
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 0 }).format(value ?? 0) + ' MAD';
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: '#94A3B8',
              font: { size: 11, weight: 500 as const },
            }
          },
          y: {
            grid: {
              color: 'rgba(241, 245, 249, 1)',
            },
            border: { display: false },
            ticks: {
              color: '#94A3B8',
              font: { size: 11 },
              callback: (value) => {
                if (typeof value === 'number') {
                  return value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value.toString();
                }
                return value;
              }
            }
          }
        }
      }
    });
  }

  private renderFleetChart(): void {
    if (!this.viewReady || !this.fleetChartRef) return;
    const stats = this.s();
    if (!stats) return;

    const canvas = this.fleetChartRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Destroy previous instance
    this.fleetChartInstance?.destroy();

    const available = stats.availableVehicles || 0;
    const rented = stats.rentedVehicles || 0;
    const maintenance = stats.maintenanceVehicles || 0;

    this.fleetChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Disponibles', 'Loués', 'Maintenance'],
        datasets: [{
          data: [available, rented, maintenance],
          backgroundColor: ['#10B981', '#3B82F6', '#F59E0B'],
          borderColor: '#ffffff',
          borderWidth: 3,
          hoverBorderWidth: 0,
          hoverOffset: 6,
        }]
      },
      options: {
        responsive: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1E293B',
            titleColor: '#F8FAFC',
            bodyColor: '#CBD5E1',
            titleFont: { weight: 'bold', size: 13 },
            bodyFont: { size: 12 },
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: (context) => {
                const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const value = context.parsed;
                const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                return `${context.label}: ${value} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }
}
