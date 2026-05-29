import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { LucideAngularModule, Building2, Users, Car, UserCheck, FileText, CreditCard } from 'lucide-angular';

interface PlatformStats {
  totalOrganisations: number;
  totalUsers: number;
  totalVehicles: number;
  totalClients: number;
  totalRentals: number;
  totalInvoices: number;
}

@Component({
  selector: 'app-platform-dashboard',
  standalone: true,
  imports: [StatCardComponent, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Dashboard Plateforme</h1>
        <p class="text-sm text-slate-400 mt-1">Vue d'ensemble de toute la plateforme KarFlow</p>
      </div>

      <!-- Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
        <div class="animate-fade-in-up animate-stagger-1">
          <app-stat-card [icon]="Building2Icon" label="Organisations" [value]="stats()?.totalOrganisations ?? 0" color="purple" />
        </div>
        <div class="animate-fade-in-up animate-stagger-2">
          <app-stat-card [icon]="UsersIcon" label="Utilisateurs" [value]="stats()?.totalUsers ?? 0" color="blue" />
        </div>
        <div class="animate-fade-in-up animate-stagger-3">
          <app-stat-card [icon]="CarIcon" label="Vehicules" [value]="stats()?.totalVehicles ?? 0" color="cyan" />
        </div>
        <div class="animate-fade-in-up animate-stagger-4">
          <app-stat-card [icon]="UserCheckIcon" label="Clients" [value]="stats()?.totalClients ?? 0" color="emerald" />
        </div>
        <div class="animate-fade-in-up animate-stagger-5">
          <app-stat-card [icon]="FileTextIcon" label="Locations" [value]="stats()?.totalRentals ?? 0" color="amber" />
        </div>
        <div class="animate-fade-in-up animate-stagger-6">
          <app-stat-card [icon]="CreditCardIcon" label="Factures" [value]="stats()?.totalInvoices ?? 0" color="rose" />
        </div>
      </div>

      <!-- Empty state when loading -->
      @if (!stats()) {
        <div class="flex items-center justify-center py-20">
          <div class="text-center">
            <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center mb-4">
              <lucide-icon [img]="Building2Icon" [size]="28" class="text-purple-400"></lucide-icon>
            </div>
            <p class="text-sm text-slate-400">Chargement des statistiques...</p>
          </div>
        </div>
      }
    </div>
  `
})
export class PlatformDashboardComponent implements OnInit {
  private api = inject(ApiService);

  stats = signal<PlatformStats | null>(null);

  Building2Icon = Building2;
  UsersIcon = Users;
  CarIcon = Car;
  UserCheckIcon = UserCheck;
  FileTextIcon = FileText;
  CreditCardIcon = CreditCard;

  ngOnInit(): void {
    this.api.get<PlatformStats>('/platform/stats').subscribe({
      next: data => this.stats.set(data),
      error: () => this.stats.set(null)
    });
  }
}
