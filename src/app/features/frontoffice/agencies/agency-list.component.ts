import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, MapPin, Car, Star, Building2, Search } from 'lucide-angular';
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
}

@Component({
  selector: 'app-agency-list',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-slate-50">
      <!-- Header -->
      <div class="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-white mb-3">Nos Agences Partenaires</h1>
          <p class="text-blue-200 text-sm sm:text-base max-w-xl mx-auto">Decouvrez nos agences de location de vehicules a travers tout le Maroc</p>
        </div>
      </div>

      <!-- Agency Grid -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        @if (loading()) {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (s of [1,2,3,4,5,6]; track s) {
              <div class="bg-white rounded-2xl border border-slate-100 p-6">
                <div class="flex items-center gap-4 mb-4">
                  <div class="w-14 h-14 rounded-full fo-skeleton"></div>
                  <div class="flex-1 space-y-2">
                    <div class="h-5 fo-skeleton w-2/3"></div>
                    <div class="h-4 fo-skeleton w-1/2"></div>
                  </div>
                </div>
                <div class="h-10 fo-skeleton mt-4"></div>
              </div>
            }
          </div>
        } @else if (agencies().length === 0) {
          <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
            <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <lucide-icon [img]="SearchIcon" [size]="28" class="text-slate-300"></lucide-icon>
            </div>
            <p class="text-lg font-semibold text-slate-400">Aucune agence trouvee</p>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (agency of agencies(); track agency.id; let i = $index) {
              <div class="group bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 p-6"
                   style="animation: fo-fade-in 0.4s ease-out both;" [style.animation-delay]="(i * 60) + 'ms'">
                <!-- Logo + Name -->
                <div class="flex items-center gap-4 mb-4">
                  <div class="w-14 h-14 rounded-full flex items-center justify-center shrink-0 text-white font-extrabold text-lg"
                       [style.background]="getAvatarGradient(agency.name)">
                    {{ getInitials(agency.name) }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-base font-bold text-slate-900 truncate">{{ agency.name }}</h3>
                    @if (agency.partnerBadge) {
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-white bg-gradient-to-r from-violet-600 to-violet-500 rounded-md mt-1">
                        &#9733; Partenaire MAX
                      </span>
                    }
                  </div>
                </div>

                <!-- Cities -->
                @if (getAgencyCities(agency).length > 0) {
                  <div class="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                    <lucide-icon [img]="MapPinIcon" [size]="13" class="text-slate-400 shrink-0"></lucide-icon>
                    <span class="truncate">{{ getAgencyCities(agency).join(', ') }}</span>
                  </div>
                }

                <!-- Vehicle count -->
                <div class="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                  <lucide-icon [img]="CarIcon" [size]="13" class="text-slate-400"></lucide-icon>
                  <span>{{ agency.vehicleCount || 0 }} vehicules</span>
                </div>

                <!-- Rating -->
                <div class="flex items-center gap-1 mb-5">
                  @for (s of [1,2,3,4,5]; track s) {
                    <lucide-icon [img]="StarIcon" [size]="14"
                                 [class]="s <= (agency.rating || 4) ? 'text-amber-400' : 'text-slate-200'"></lucide-icon>
                  }
                  <span class="text-xs text-slate-400 ml-1">{{ agency.rating || 4.0 }}</span>
                </div>

                <!-- CTA -->
                <a [routerLink]="['/agencies', agency.id]"
                   class="block w-full py-2.5 text-center text-sm font-semibold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors">
                  Voir les vehicules
                </a>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class AgencyListComponent implements OnInit {
  private api = inject(ApiService);

  MapPinIcon = MapPin; CarIcon = Car; StarIcon = Star; Building2Icon = Building2; SearchIcon = Search;

  agencies = signal<Agency[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.api.get<any>('/public/agencies').pipe(
      catchError(() => of([]))
    ).subscribe({
      next: (res: any) => {
        const content = res?.content || res || [];
        this.agencies.set(Array.isArray(content) ? content : []);
        this.loading.set(false);
      },
      error: () => {
        this.agencies.set([]);
        this.loading.set(false);
      }
    });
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

  getAgencyCities(agency: Agency): string[] {
    if (agency.cityNames && agency.cityNames.length > 0) return agency.cityNames;
    if (agency.cities && agency.cities.length > 0) return agency.cities.map(c => c.name);
    return [];
  }
}
