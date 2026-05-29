import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, MapPin, Car, Star, Building2, ArrowLeft, Users, Settings2, Fuel, Heart, Gauge, Search } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { catchError, of } from 'rxjs';

interface Agency {
  id: string;
  name: string;
  cityNames?: string[];
  cities?: { id: string; name: string }[];
  vehicleCount?: number;
  rating?: number;
  partnerBadge?: boolean;
  logoUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface Vehicle {
  id: string; brandName: string; modelName: string; categoryName: string;
  seatCount: number; doorCount: number; fuelType: string; transmissionType: string;
  horsePower: number; year: number; dailyRate: number; totalPrice: number;
  agencyName: string; agencyLogoUrl: string; photoUrl: string;
  partnerBadge?: boolean;
}

@Component({
  selector: 'app-agency-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-slate-50">
      @if (agency()) {
        <!-- Hero -->
        <div class="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 py-12 sm:py-16">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <a routerLink="/agencies" class="inline-flex items-center gap-2 text-sm text-blue-200 hover:text-white transition-colors mb-6">
              <lucide-icon [img]="ArrowLeftIcon" [size]="16"></lucide-icon>
              Toutes les agences
            </a>
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <!-- Agency avatar -->
              <div class="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-xl"
                   [style.background]="getAvatarGradient(agency()!.name)">
                {{ getInitials(agency()!.name) }}
              </div>
              <div class="flex-1">
                <div class="flex flex-wrap items-center gap-3 mb-2">
                  <h1 class="text-2xl sm:text-3xl font-extrabold text-white">{{ agency()!.name }}</h1>
                  @if (agency()!.partnerBadge) {
                    <span class="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-gradient-to-r from-violet-500 to-violet-400 rounded-lg shadow-md">
                      &#9733; Partenaire MAX
                    </span>
                  }
                </div>
                <!-- Rating -->
                <div class="flex items-center gap-1 mb-2">
                  @for (s of [1,2,3,4,5]; track s) {
                    <lucide-icon [img]="StarIcon" [size]="16"
                                 [class]="s <= (agency()!.rating || 4) ? 'text-amber-400' : 'text-blue-300'"></lucide-icon>
                  }
                  <span class="text-sm text-blue-200 ml-1">{{ agency()!.rating || 4.0 }}</span>
                </div>
                <!-- Cities -->
                @if (getAgencyCities().length > 0) {
                  <div class="flex items-center gap-1.5 text-sm text-blue-200">
                    <lucide-icon [img]="MapPinIcon" [size]="14" class="text-blue-300"></lucide-icon>
                    <span>{{ getAgencyCities().join(', ') }}</span>
                  </div>
                }
                <!-- Contact -->
                @if (agency()!.phone || agency()!.email) {
                  <div class="flex flex-wrap items-center gap-4 mt-2 text-xs text-blue-200">
                    @if (agency()!.phone) {
                      <span>{{ agency()!.phone }}</span>
                    }
                    @if (agency()!.email) {
                      <span>{{ agency()!.email }}</span>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Stats row -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div class="grid grid-cols-3 gap-4">
            <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <p class="text-2xl font-extrabold text-blue-600">{{ vehicles().length }}</p>
              <p class="text-xs text-slate-400 font-semibold mt-1">Vehicules</p>
            </div>
            <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <p class="text-2xl font-extrabold text-blue-600">{{ getAgencyCities().length }}</p>
              <p class="text-xs text-slate-400 font-semibold mt-1">Villes</p>
            </div>
            <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <div class="flex items-center justify-center gap-1">
                <lucide-icon [img]="StarIcon" [size]="18" class="text-amber-400"></lucide-icon>
                <span class="text-2xl font-extrabold text-blue-600">{{ agency()!.rating || 4.0 }}</span>
              </div>
              <p class="text-xs text-slate-400 font-semibold mt-1">Note</p>
            </div>
          </div>
        </div>

        <!-- Vehicle grid -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h2 class="text-xl font-bold text-slate-900 mb-6">Vehicules disponibles</h2>

          @if (loadingVehicles()) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (s of [1,2,3]; track s) {
                <div class="bg-white rounded-2xl overflow-hidden border border-slate-100">
                  <div class="h-48 fo-skeleton"></div>
                  <div class="p-5 space-y-3">
                    <div class="h-5 fo-skeleton w-3/4"></div>
                    <div class="h-4 fo-skeleton w-1/2"></div>
                    <div class="h-10 fo-skeleton w-full mt-4"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (vehicles().length === 0) {
            <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
              <div class="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <lucide-icon [img]="CarIcon" [size]="36" class="text-slate-300"></lucide-icon>
              </div>
              <p class="text-lg font-semibold text-slate-400">Aucun vehicule disponible</p>
              <p class="text-sm text-slate-300 mt-1">Cette agence n'a pas encore ajoute de vehicules</p>
            </div>
          } @else {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (v of vehicles(); track v.id; let i = $index) {
                <div class="group bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                     style="animation: fo-fade-in 0.4s ease-out both;" [style.animation-delay]="(i * 60) + 'ms'">
                  <!-- Photo -->
                  <div class="relative h-48 overflow-hidden">
                    @if (v.photoUrl) {
                      <img [src]="v.photoUrl" [alt]="v.brandName + ' ' + v.modelName"
                           class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                    } @else {
                      <div class="w-full h-full bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 flex items-center justify-center">
                        <lucide-icon [img]="CarIcon" [size]="48" class="text-slate-300"></lucide-icon>
                      </div>
                    }
                    <!-- Category badge -->
                    <div class="absolute top-3 left-3 flex items-center gap-1.5">
                      <span class="px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm rounded-lg shadow-sm"
                            [class]="getCategoryBadgeClass(v.categoryName)">
                        {{ v.categoryName }}
                      </span>
                      @if (v.partnerBadge) {
                        <span class="px-2 py-1 text-[10px] font-bold text-white bg-gradient-to-r from-violet-600 to-violet-500 backdrop-blur-sm rounded-lg flex items-center gap-1 shadow-md shadow-violet-500/20">
                          &#9733; Partenaire MAX
                        </span>
                      }
                    </div>
                    <!-- Favorite -->
                    <button (click)="toggleFavorite(v.id); $event.stopPropagation()"
                            class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center transition-all hover:bg-white hover:scale-110 shadow-sm"
                            [class]="favorites().has(v.id) ? 'text-rose-500' : 'text-slate-400'">
                      <lucide-icon [img]="HeartIcon" [size]="16"></lucide-icon>
                    </button>
                  </div>

                  <!-- Card body -->
                  <div class="p-5">
                    <h3 class="text-lg font-bold text-slate-900 mb-0.5">{{ v.brandName }} {{ v.modelName }}</h3>
                    <p class="text-xs text-slate-400 mb-3">{{ v.year }}</p>

                    <div class="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                      <lucide-icon [img]="Building2Icon" [size]="13" class="text-slate-400"></lucide-icon>
                      <span>{{ v.agencyName }}</span>
                    </div>

                    <div class="flex items-center gap-3 text-[11px] text-slate-400 mb-4">
                      <span class="flex items-center gap-1">
                        <lucide-icon [img]="UsersIcon" [size]="13"></lucide-icon>
                        {{ v.seatCount || 5 }} pl.
                      </span>
                      <span class="flex items-center gap-1">
                        <lucide-icon [img]="SettingsIcon" [size]="13"></lucide-icon>
                        {{ getTransmissionLabel(v.transmissionType) }}
                      </span>
                      <span class="flex items-center gap-1">
                        <lucide-icon [img]="FuelIcon" [size]="13"></lucide-icon>
                        {{ getFuelLabel(v.fuelType) }}
                      </span>
                    </div>

                    @if (v.horsePower) {
                      <div class="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
                        <lucide-icon [img]="GaugeIcon" [size]="13"></lucide-icon>
                        <span>{{ v.horsePower }} CV</span>
                      </div>
                    }

                    <div class="flex items-end justify-between pt-4 border-t border-slate-100">
                      <div>
                        <span class="text-2xl font-extrabold text-blue-600">{{ v.dailyRate }}</span>
                        <span class="text-xs text-slate-400"> MAD/jour</span>
                        @if (v.totalPrice && v.totalPrice !== v.dailyRate) {
                          <p class="text-[11px] text-slate-400 mt-0.5">Total : {{ v.totalPrice | number:'1.0-0' }} MAD</p>
                        }
                      </div>
                      <a [routerLink]="['/vehicles', v.id]"
                         class="px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-blue-500/40 transition-all btn-press">
                        Reserver
                      </a>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      } @else if (loading()) {
        <div class="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 py-16">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center gap-6">
              <div class="w-20 h-20 rounded-2xl fo-skeleton bg-blue-500/30"></div>
              <div class="space-y-3">
                <div class="h-8 fo-skeleton w-48 bg-blue-500/30"></div>
                <div class="h-4 fo-skeleton w-32 bg-blue-500/30"></div>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class AgencyDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  MapPinIcon = MapPin; CarIcon = Car; StarIcon = Star; Building2Icon = Building2;
  ArrowLeftIcon = ArrowLeft; UsersIcon = Users; SettingsIcon = Settings2;
  FuelIcon = Fuel; HeartIcon = Heart; GaugeIcon = Gauge; SearchIcon = Search;

  agency = signal<Agency | null>(null);
  vehicles = signal<Vehicle[]>([]);
  loading = signal(true);
  loadingVehicles = signal(true);
  favorites = signal<Set<string>>(new Set());

  private fuelLabels: Record<string, string> = {
    'DIESEL': 'Diesel', 'GASOLINE': 'Essence', 'ELECTRIC': 'Électrique', 'HYBRID': 'Hybride'
  };

  private transmissionLabels: Record<string, string> = {
    'MANUAL': 'Manuelle', 'AUTOMATIC': 'Automatique'
  };

  getFuelLabel(fuelType: string): string {
    return this.fuelLabels[fuelType] || fuelType || 'Diesel';
  }

  getTransmissionLabel(transmissionType: string): string {
    return this.transmissionLabels[transmissionType] || transmissionType || 'Manuelle';
  }

  getCategoryBadgeClass(categoryName: string): string {
    const name = (categoryName || '').toLowerCase();
    if (name.includes('conomique') || name.includes('economique')) return 'bg-blue-500/90';
    if (name.includes('confort')) return 'bg-emerald-500/90';
    if (name.includes('suv')) return 'bg-purple-500/90';
    if (name.includes('premium') || name.includes('luxe')) return 'bg-amber-500/90';
    return 'bg-blue-500/90';
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.get<Agency>(`/public/agencies/${id}`).pipe(
        catchError(() => of(null))
      ).subscribe({
        next: (agency) => {
          this.agency.set(agency);
          this.loading.set(false);
        },
        error: () => { this.loading.set(false); }
      });

      this.api.get<any>(`/public/agencies/${id}/vehicles`).pipe(
        catchError(() => of([]))
      ).subscribe({
        next: (res: any) => {
          const content = res?.content || res || [];
          this.vehicles.set(Array.isArray(content) ? content : []);
          this.loadingVehicles.set(false);
        },
        error: () => {
          this.vehicles.set([]);
          this.loadingVehicles.set(false);
        }
      });
    }
  }

  getInitials(name: string): string {
    if (!name) return 'AG';
    const parts = name.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  }

  getAvatarGradient(name: string): string {
    const gradients = [
      'linear-gradient(135deg, #3b82f6, #6366f1)',
      'linear-gradient(135deg, #10b981, #059669)',
      'linear-gradient(135deg, #8b5cf6, #7c3aed)',
      'linear-gradient(135deg, #f59e0b, #d97706)',
      'linear-gradient(135deg, #ef4444, #dc2626)',
      'linear-gradient(135deg, #06b6d4, #0891b2)',
    ];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
  }

  getAgencyCities(): string[] {
    const a = this.agency();
    if (!a) return [];
    if (a.cityNames && a.cityNames.length > 0) return a.cityNames;
    if (a.cities && a.cities.length > 0) return a.cities.map(c => c.name);
    return [];
  }

  toggleFavorite(id: string): void {
    const fav = new Set(this.favorites());
    if (fav.has(id)) fav.delete(id);
    else fav.add(id);
    this.favorites.set(fav);
  }
}
