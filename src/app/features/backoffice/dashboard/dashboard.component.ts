import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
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
          <h1 class="text-2xl font-bold text-slate-800">Tableau de bord</h1>
          <p class="text-sm text-slate-400 mt-1">Vue d'ensemble de votre activité</p>
        </div>
        <div class="flex items-center gap-2">
          @for (p of periods; track p.value) {
            <button (click)="selectedPeriod.set(p.value); loadRevenue()"
                    class="px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 btn-press"
                    [class]="selectedPeriod() === p.value
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'">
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
        <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 hover-lift animate-fade-in-up">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider">Revenus</h3>
              <p class="text-2xl font-bold text-slate-800 mt-1">{{ formatCurrency(totalRevenueInPeriod()) }}</p>
            </div>
            <div class="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600">
              <lucide-icon [img]="ArrowUpRightIcon" [size]="14"></lucide-icon>
              +12.5%
            </div>
          </div>
          <!-- Chart bars -->
          <div class="flex items-end gap-2 h-48">
            @for (point of revenue(); track point.period; let i = $index) {
              <div class="flex-1 flex flex-col items-center gap-1.5 group">
                <div class="text-[10px] font-semibold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {{ point.amount | number:'1.0-0' }}
                </div>
                <div class="w-full rounded-t-lg transition-all duration-500 ease-out cursor-pointer group-hover:opacity-80"
                     [style.height.%]="getBarHeight(point.amount)"
                     [class]="i === revenue().length - 1 ? 'bg-gradient-to-t from-blue-600 to-blue-400' : 'bg-gradient-to-t from-blue-500/20 to-blue-400/40'">
                </div>
                <span class="text-[10px] text-slate-400 font-medium truncate w-full text-center">{{ point.period.substring(0, 3) }}</span>
              </div>
            }
            @if (!revenue().length) {
              @for (i of [1,2,3,4,5,6]; track i) {
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full rounded-t-lg bg-slate-100" [style.height.%]="10 + i * 12"></div>
                  <span class="text-[10px] text-slate-300">—</span>
                </div>
              }
            }
          </div>
        </div>

        <!-- Fleet occupancy donut -->
        <div class="bg-white rounded-2xl border border-slate-100 p-6 hover-lift animate-fade-in-up">
          <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">Occupation flotte</h3>
          <div class="flex flex-col items-center">
            <!-- SVG Donut -->
            <div class="relative w-44 h-44 mb-6">
              <svg class="w-44 h-44 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" stroke-width="12"/>
                <!-- Rented segment -->
                <circle cx="50" cy="50" r="38" fill="none" stroke="url(#donutBlue)" stroke-width="12"
                        stroke-linecap="round"
                        [attr.stroke-dasharray]="circumference"
                        [attr.stroke-dashoffset]="rentedOffset()"
                        class="transition-all duration-1000 ease-out"/>
                <!-- Maintenance segment -->
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F59E0B" stroke-width="12"
                        stroke-linecap="round"
                        [attr.stroke-dasharray]="circumference"
                        [attr.stroke-dashoffset]="maintenanceOffset()"
                        [style.transform]="'rotate(' + rentedAngle() + 'deg)'"
                        style="transform-origin: 50% 50%"
                        class="transition-all duration-1000 ease-out"/>
                <defs>
                  <linearGradient id="donutBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#3B82F6"/>
                    <stop offset="100%" stop-color="#06B6D4"/>
                  </linearGradient>
                </defs>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-3xl font-bold text-slate-800">{{ s()?.fleetOccupancyRate ?? 0 }}%</span>
                <span class="text-[11px] text-slate-400">occupé</span>
              </div>
            </div>
            <!-- Legend -->
            <div class="w-full space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"></span>
                  <span class="text-sm text-slate-600">Loués</span>
                </div>
                <span class="text-sm font-bold text-slate-800">{{ s()?.rentedVehicles ?? 0 }}</span>
              </div>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <span class="text-sm text-slate-600">Disponibles</span>
                </div>
                <span class="text-sm font-bold text-slate-800">{{ s()?.availableVehicles ?? 0 }}</span>
              </div>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span class="text-sm text-slate-600">Maintenance</span>
                </div>
                <span class="text-sm font-bold text-slate-800">{{ s()?.maintenanceVehicles ?? 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom row -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <!-- Upcoming returns -->
        <div class="bg-white rounded-2xl border border-slate-100 p-6 hover-lift animate-fade-in-up">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider">Retours à venir</h3>
            <lucide-icon [img]="CalendarIcon" [size]="18" class="text-slate-300"></lucide-icon>
          </div>
          @if (s()?.upcomingReturns?.length) {
            <div class="space-y-1">
              @for (ret of s()!.upcomingReturns; track ret.rentalId) {
                <div class="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-slate-50 transition-colors duration-150 cursor-pointer group">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-transform duration-200 group-hover:scale-105"
                         [class]="ret.overdue ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'">
                      {{ ret.clientFullName.substring(0, 2).toUpperCase() }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-700">{{ ret.clientFullName }}</p>
                      <p class="text-[11px] text-slate-400">{{ ret.vehicleModelName }} — {{ ret.vehicleLicensePlate }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-xs text-slate-400 hidden sm:block">{{ ret.endDate }}</span>
                    <app-status-badge [status]="ret.overdue ? 'OVERDUE' : 'ACTIVE'" />
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="flex flex-col items-center justify-center py-12 text-slate-300">
              <lucide-icon [img]="CalendarIcon" [size]="32" class="mb-3"></lucide-icon>
              <p class="text-sm font-medium">Aucun retour prévu</p>
              <p class="text-xs mt-1">dans les 7 prochains jours</p>
            </div>
          }
        </div>

        <!-- Quick stats / Activity -->
        <div class="bg-white rounded-2xl border border-slate-100 p-6 hover-lift animate-fade-in-up">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider">Résumé rapide</h3>
            <lucide-icon [img]="TrendingUpIcon" [size]="18" class="text-slate-300"></lucide-icon>
          </div>
          <div class="space-y-4">
            <!-- Metric rows -->
            <div class="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                  <lucide-icon [img]="CarIcon" [size]="16" class="text-white"></lucide-icon>
                </div>
                <div>
                  <p class="text-xs text-slate-400">Taux d'occupation</p>
                  <p class="text-sm font-bold text-slate-800">{{ s()?.fleetOccupancyRate ?? 0 }}%</p>
                </div>
              </div>
              <div class="h-8 w-16">
                <!-- Mini sparkline -->
                <svg viewBox="0 0 60 30" class="w-full h-full">
                  <polyline points="0,25 10,20 20,15 30,18 40,10 50,12 60,5" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </div>
            </div>

            <div class="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/20">
                  <lucide-icon [img]="WalletIcon" [size]="16" class="text-white"></lucide-icon>
                </div>
                <div>
                  <p class="text-xs text-slate-400">Revenu moyen / location</p>
                  <p class="text-sm font-bold text-slate-800">{{ avgRevenue() }} MAD</p>
                </div>
              </div>
              <div class="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <lucide-icon [img]="ArrowUpRightIcon" [size]="14"></lucide-icon>
                +5%
              </div>
            </div>

            <div class="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-md shadow-amber-500/20">
                  <lucide-icon [img]="CreditCardIcon" [size]="16" class="text-white"></lucide-icon>
                </div>
                <div>
                  <p class="text-xs text-slate-400">Factures en attente</p>
                  <p class="text-sm font-bold text-slate-800">{{ s()?.unpaidInvoices ?? 0 }}</p>
                </div>
              </div>
              @if ((s()?.unpaidInvoices ?? 0) > 0) {
                <div class="flex items-center gap-1 text-xs font-semibold text-rose-600">
                  <lucide-icon [img]="ArrowDownRightIcon" [size]="14"></lucide-icon>
                  À traiter
                </div>
              }
            </div>

            <div class="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-xl">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-md shadow-rose-500/20">
                  <lucide-icon [img]="AlertTriangleIcon" [size]="16" class="text-white"></lucide-icon>
                </div>
                <div>
                  <p class="text-xs text-slate-400">Retards</p>
                  <p class="text-sm font-bold text-slate-800">{{ s()?.overdueRentals ?? 0 }} location(s)</p>
                </div>
              </div>
              @if ((s()?.overdueRentals ?? 0) > 0) {
                <span class="relative flex h-3 w-3">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);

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

  circumference = 2 * Math.PI * 38;

  rentedOffset = computed(() => {
    const total = this.s()?.totalVehicles || 1;
    const rented = this.s()?.rentedVehicles || 0;
    return this.circumference - (rented / total) * this.circumference;
  });

  rentedAngle = computed(() => {
    const total = this.s()?.totalVehicles || 1;
    const rented = this.s()?.rentedVehicles || 0;
    return (rented / total) * 360;
  });

  maintenanceOffset = computed(() => {
    const total = this.s()?.totalVehicles || 1;
    const maint = this.s()?.maintenanceVehicles || 0;
    return this.circumference - (maint / total) * this.circumference;
  });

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
      next: data => this.s.set(data),
      error: () => this.s.set(null)
    });
    this.loadRevenue();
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
      next: data => this.revenue.set(data),
      error: () => this.revenue.set([])
    });
  }

  getBarHeight(amount: number): number {
    const max = Math.max(...this.revenue().map(p => p.amount), 1);
    return Math.max((amount / max) * 90, 5);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 0 }).format(amount) + ' MAD';
  }
}
